"use server"

import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createMerchantAction(formData: FormData) {
    try {
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        if (!name || !email || !password) {
            return { error: "Missing required fields" };
        }

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return { error: "Email already registered" };
        }

        const passwordHash = await hashPassword(password);

        await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
                role: "MERCHANT",
                isManual: true,
                status: "ACTIVE",
                kycStatus: "APPROVED",
            },
        });

        revalidatePath("/admin/merchants");
        return { success: true };
    } catch (error) {
        console.error("Failed to create merchant:", error);
        return { error: "Internal server error" };
    }
}

import { unstable_noStore as noStore } from "next/cache";

export async function getMerchantsAction({
    page = 1,
    limit = 10,
    search = "",
    statusFilter = "all",
    sourceFilter = "all"
}: {
    page?: number;
    limit?: number;
    search?: string;
    statusFilter?: string;
    sourceFilter?: string;
} = {}) {
    noStore();
    try {
        const skip = (page - 1) * limit;

        const whereClause: any = { role: "MERCHANT" };

        if (statusFilter !== "all") {
            whereClause.status = statusFilter;
        }

        if (sourceFilter === "manual") {
            whereClause.isManual = true;
        } else if (sourceFilter === "registered") {
            whereClause.isManual = false;
        }

        if (search) {
            whereClause.OR = [
                { name: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
                { kycFullName: { contains: search, mode: "insensitive" } },
                { kycDocumentNumber: { contains: search, mode: "insensitive" } },
            ];
        }

        const [merchants, total, allStats, settings, completedGrouped, pendingApprovalGrouped, targetedOrders] = await Promise.all([
            prisma.user.findMany({
                where: whereClause,
                skip,
                take: limit,
                include: {
                    orders: {
                        where: { status: "COMPLETED" },
                        select: { totalAmount: true, expectedProfit: true }
                    },
                    withdrawals: {
                        where: { status: { not: "REJECTED" } },
                        select: { amount: true }
                    },
                    _count: {
                        select: { referrals: true }
                    }
                },
                orderBy: {
                    createdAt: "desc",
                },
            }),
            prisma.user.count({ where: whereClause }),
            Promise.all([
                prisma.user.count({ where: { role: "MERCHANT" } }),
                prisma.user.count({ where: { role: "MERCHANT", status: "INACTIVE" } }),
                prisma.user.count({ where: { role: "MERCHANT", isManual: false } }),
                prisma.user.count({ where: { role: "MERCHANT", isManual: true } }),
                prisma.user.count({ where: { role: "MERCHANT", status: "BLOCKED" } }),
                prisma.user.count({ where: { role: "MERCHANT", kycStatus: "PENDING" } }),
            ]),
            prisma.settings.findFirst({
                select: { referralCommissionRate: true }
            }),
            // Completed orders grouped by merchantId
            prisma.order.groupBy({
                by: ['merchantId'],
                where: { status: 'COMPLETED', merchantId: { not: null } },
                _count: { _all: true },
            }),
            // Pending approval: ACTIVE orders where merchant has submitted payment
            prisma.order.groupBy({
                by: ['merchantId'],
                where: {
                    status: 'ACTIVE',
                    merchantId: { not: null },
                    OR: [
                        { txId: { not: null } },
                        { adminPaymentDetails: { not: null } },
                    ]
                },
                _count: { _all: true },
            }),
            // Targeted but unassigned ACTIVE orders (Queue)
            prisma.order.findMany({
                where: { status: 'ACTIVE', merchantId: null, NOT: { allowedMerchants: { equals: [] } } },
                select: { allowedMerchants: true },
            }),
        ]);

        const [totalAll, totalWaiting, totalRegistered, totalManual, totalBlocked, totalKycPending] = allStats;
        const globalCommissionRate = settings?.referralCommissionRate || 0;

        const completedMap: Record<string, number> = {};
        completedGrouped.forEach(g => { if (g.merchantId) completedMap[g.merchantId] = g._count._all; });

        const pendingApprovalMap: Record<string, number> = {};
        pendingApprovalGrouped.forEach(g => { if (g.merchantId) pendingApprovalMap[g.merchantId] = g._count._all; });

        const queueMap: Record<string, number> = {};
        targetedOrders.forEach(o => {
            o.allowedMerchants.forEach((mId: string) => {
                queueMap[mId] = (queueMap[mId] || 0) + 1;
            });
        });

        return {
            merchants: merchants.map((m) => {
                const totalInvestment = m.orders.reduce((sum, o) => sum + o.totalAmount, 0);
                const totalProfit = m.orders.reduce((sum, o) => sum + o.expectedProfit, 0);
                const totalWithdrawals = m.withdrawals.reduce((sum, w) => sum + w.amount, 0);
                const referralEarnings = (m as any).referralEarnings || 0;

                const { orders, withdrawals, ...userProps } = m;
                return {
                    ...userProps,
                    status: userProps.status as any,
                    kycStatus: userProps.kycStatus as any,
                    walletNetwork: userProps.walletNetwork as any,
                    referralCommissionRate: (userProps as any).referralCommissionRate,
                    totalOrders: orders.length,
                    totalVolume: totalInvestment,
                    totalProfit: totalProfit,
                    balance: totalInvestment + totalProfit + referralEarnings - totalWithdrawals,
                    referralCount: m._count.referrals,
                    referralEarnings: m.referralEarnings,
                    completedCount: completedMap[m.id] || 0,
                    pendingApprovalCount: pendingApprovalMap[m.id] || 0,
                    queueCount: queueMap[m.id] || 0,
                    createdAt: userProps.createdAt.toISOString(),
                    kycSubmittedAt: (userProps as any).kycSubmittedAt?.toISOString() || null,
                };
            }),
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            },
            stats: {
                total: totalAll,
                waiting: totalWaiting,
                registered: totalRegistered,
                manual: totalManual,
                blocked: totalBlocked,
                kycPending: totalKycPending,
                globalCommissionRate
            }
        };
    } catch (error) {
        console.error("Failed to fetch merchants:", error);
        return { error: "Failed to fetch merchants" };
    }
}

export async function getActiveMerchantsForSelectionAction() {
    noStore();
    try {
        const merchants = await prisma.user.findMany({
            where: {
                role: "MERCHANT",
                status: "ACTIVE",
            },
            select: {
                id: true,
                name: true,
                email: true,
                status: true,
            },
            orderBy: {
                name: "asc",
            },
        });

        return { merchants };
    } catch (error) {
        console.error("Failed to fetch merchants for selection:", error);
        return { error: "Failed to fetch merchants" };
    }
}

export async function deleteMerchantAction(id: string) {
    try {
        await prisma.user.delete({
            where: { id },
        });
        revalidatePath("/admin/merchants");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete merchant:", error);
        return { error: "Failed to delete merchant" };
    }
}

// Force re-bundle for isManual schema update
