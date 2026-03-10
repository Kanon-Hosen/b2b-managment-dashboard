export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const merchantRecord = await prisma.user.findUnique({
            where: { id: session.userId },
            select: {
                id: true,
                name: true,
                email: true,
                walletAddress: true,
                walletNetwork: true,
                walletQrUrl: true,
                status: true,
                orders: {
                    where: { status: "COMPLETED" },
                    select: { totalAmount: true, expectedProfit: true }
                },
                withdrawals: {
                    where: { status: { not: "REJECTED" } },
                    select: { amount: true }
                }
            },
        });

        if (!merchantRecord) {
            return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
        }

        const totalInvestment = merchantRecord.orders.reduce((sum, o) => sum + o.totalAmount, 0);
        const totalProfit = merchantRecord.orders.reduce((sum, o) => sum + o.expectedProfit, 0);
        const totalWithdrawals = merchantRecord.withdrawals.reduce((sum, w) => sum + w.amount, 0);

        const { orders, withdrawals, ...merchantParams } = merchantRecord;

        const merchant = {
            ...merchantParams,
            totalOrders: orders.length,
            totalVolume: totalInvestment,
            totalProfit: totalProfit,
            balance: totalInvestment + totalProfit - totalWithdrawals
        };

        return NextResponse.json(merchant);
    } catch (error) {
        console.error("Fetch merchant profile error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { name, walletAddress, walletNetwork, walletQrUrl } = body;

        const updatedMerchant = await prisma.user.update({
            where: { id: session.userId },
            data: {
                name,
                walletAddress,
                walletNetwork,
                walletQrUrl,
            },
        });

        return NextResponse.json(updatedMerchant);
    } catch (error) {
        console.error("Update merchant profile error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
