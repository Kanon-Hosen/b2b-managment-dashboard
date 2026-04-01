export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { startOfMonth, subMonths, endOfMonth } from "date-fns";

export async function GET() {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const now = new Date();
        const startOfCurrentMonth = startOfMonth(now);
        const startOfLastMonth = startOfMonth(subMonths(now, 1));
        const endOfLastMonth = endOfMonth(subMonths(now, 1));

        // Total Received (Platform Revenue)
        const completedOrders = await prisma.order.findMany({
            where: { status: "COMPLETED" },
            select: { totalAmount: true, expectedProfit: true, createdAt: true, updatedAt: true }
        });

        let totalRevenue = 0;
        let lastMonthRevenue = 0;
        let currentMonthRevenue = 0;

        completedOrders.forEach(order => {
            const revenue = order.totalAmount;
            totalRevenue += revenue;

            if (order.createdAt >= startOfCurrentMonth) {
                currentMonthRevenue += revenue;
            } else if (order.createdAt >= startOfLastMonth && order.createdAt <= endOfLastMonth) {
                lastMonthRevenue += revenue;
            }
        });

        const revenueChange = lastMonthRevenue === 0 ? 100 : Math.round(((currentMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100);

        // Orders metrics — count only COMPLETED orders for the dashboard stat
        const totalOrdersCount = await prisma.order.count({ where: { status: "COMPLETED" } });
        const currentMonthOrders = await prisma.order.count({ where: { status: "COMPLETED", updatedAt: { gte: startOfCurrentMonth } } });
        const lastMonthOrders = await prisma.order.count({
            where: { status: "COMPLETED", updatedAt: { gte: startOfLastMonth, lte: endOfLastMonth } }
        });
        const ordersChange = lastMonthOrders === 0 ? 100 : Math.round(((currentMonthOrders - lastMonthOrders) / lastMonthOrders) * 100);

        // Merchants metrics
        const totalMerchantsCount = await prisma.user.count({ where: { role: "MERCHANT", status: "ACTIVE" } });
        const currentMonthMerchants = await prisma.user.count({
            where: { role: "MERCHANT", createdAt: { gte: startOfCurrentMonth } }
        });
        const lastMonthMerchants = await prisma.user.count({
            where: { role: "MERCHANT", createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } }
        });
        const merchantsChange = lastMonthMerchants === 0 ? (currentMonthMerchants > 0 ? 100 : 0) : Math.round(((currentMonthMerchants - lastMonthMerchants) / lastMonthMerchants) * 100);

        // Pending Withdrawals
        const pendingWithdrawalsCount = await prisma.withdrawal.count({ where: { status: "PENDING" } });

        // Generate Chart Data (Last 7 days — based on when orders were COMPLETED i.e. updatedAt)
        const chartData = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

            // Use updatedAt so newly approved orders appear on the correct day
            const startOfDay = new Date(date.setHours(0, 0, 0, 0));
            const endOfDay = new Date(date.setHours(23, 59, 59, 999));

            const dayRevenue = completedOrders
                .filter(o => o.updatedAt >= startOfDay && o.updatedAt <= endOfDay)
                .reduce((sum, o) => sum + o.totalAmount, 0);

            chartData.push({
                name: dateString,
                revenue: dayRevenue
            });
        }

        // Merchant Performance Matrix
        const merchants = await prisma.user.findMany({
            where: { role: "MERCHANT", status: "ACTIVE" },
            select: { id: true, name: true, email: true }
        });

        const activeTargetedOrders = await prisma.order.findMany({
            where: { status: "ACTIVE", merchantId: null, NOT: { allowedMerchants: { equals: [] } } },
            select: { allowedMerchants: true }
        });

        const completedOrdersGrouped = await prisma.order.groupBy({
            by: ['merchantId'],
            where: { status: "COMPLETED", NOT: { merchantId: null } },
            _count: { _all: true }
        });

        const completedMap: Record<string, number> = {};
        completedOrdersGrouped.forEach(item => {
            if (item.merchantId) completedMap[item.merchantId] = item._count._all;
        });

        const pendingMap: Record<string, number> = {};
        activeTargetedOrders.forEach(order => {
            order.allowedMerchants.forEach(mId => {
                pendingMap[mId] = (pendingMap[mId] || 0) + 1;
            });
        });

        const merchantStats = merchants.map(m => ({
            id: m.id,
            name: m.name,
            email: m.email,
            completedCount: completedMap[m.id] || 0,
            pendingCount: pendingMap[m.id] || 0
        })).sort((a, b) => (b.completedCount + b.pendingCount) - (a.completedCount + a.pendingCount))
            .slice(0, 10); // Top 10 active merchants

        return NextResponse.json({
            stats: {
                totalRevenue,
                revenueChange,
                totalOrders: totalOrdersCount,
                ordersChange,
                activeMerchants: totalMerchantsCount,
                merchantsChange,
                pendingWithdrawals: pendingWithdrawalsCount,
                withdrawalsChange: 0,
            },
            chartData,
            merchantStats
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
