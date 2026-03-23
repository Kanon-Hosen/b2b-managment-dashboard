export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT" || typeof session.userId !== "string") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const merchantId = session.userId;

        // Fetch all orders heavily relevant to the wallet logic
        const orders = await prisma.order.findMany({
            where: {
                merchantId,
                // We care about orders that have been assigned to this merchant
            },
            orderBy: {
                updatedAt: 'desc'
            }
        });

        const user = await (prisma.user.findUnique as any)({
            where: { id: merchantId },
            select: { referralEarnings: true }
        });
        const referralEarningsAmount = (user as any)?.referralEarnings || 0;

        // Fetch all withdrawals for this merchant
        const withdrawals = await prisma.withdrawal.findMany({
            where: { merchantId },
            orderBy: {
                createdAt: 'desc'
            }
        });

        // Calculate statistics
        let totalInvestAndProfit = 0;
        let totalEarnings = 0;
        let pendingEarnings = 0;

        // 1. Calculate Order Stats
        orders.forEach(order => {
            if (order.status === "COMPLETED") {
                // Completed orders = Total Amount (Invest) + Expected Profit
                totalInvestAndProfit += (order.totalAmount + order.expectedProfit);
                totalEarnings += order.expectedProfit;
            } else if (order.status === "ACTIVE" && order.txId) {
                // Pending orders = Total Amount + Expected Profit that merchant sent but admin hasn't approved
                pendingEarnings += (order.totalAmount + order.expectedProfit);
            }
        });
        
        // Include referral earnings in total earnings
        totalEarnings += referralEarningsAmount;

        // 2. Calculate Withdrawal Stats
        let lifetimeWithdrawn = 0;
        let pendingWithdrawalDeduction = 0;

        withdrawals.forEach(withdrawal => {
            if (withdrawal.status === "COMPLETED") {
                lifetimeWithdrawn += withdrawal.amount;
            } else if (withdrawal.status === "PENDING" || withdrawal.status === "APPROVED") {
                // Pending or Approved withdrawals should also be deducted from the available balance
                pendingWithdrawalDeduction += withdrawal.amount;
            }
        });

        // 3. Final Current Balance Calculation
        // Balance = (All Approved Investment + Profit + Referral Earnings) - (All Successful + Pending Withdrawals)
        const currentBalance = totalInvestAndProfit + referralEarningsAmount - lifetimeWithdrawn - pendingWithdrawalDeduction;

        // 4. Construct unified transaction history
        const transactionHistory: any[] = [];

        orders.forEach(order => {
            if (order.status === "COMPLETED") {
                transactionHistory.push({
                    id: order.id,
                    type: "earned",
                    amount: order.totalAmount + order.expectedProfit,
                    desc: `Payment & Profit for Order #${order.id.slice(0, 8)}`,
                    date: order.updatedAt.toISOString(),
                    status: order.status
                });
            } else if (order.status === "ACTIVE" && order.txId) {
                transactionHistory.push({
                    id: order.id,
                    type: "pending",
                    amount: order.totalAmount + order.expectedProfit,
                    desc: `Pending verification for Order #${order.id.slice(0, 8)}`,
                    date: order.updatedAt.toISOString(),
                    status: "PENDING" // We treat an Active order with TxID as pending payment verification
                });
            }
        });

        withdrawals.forEach(withdrawal => {
            transactionHistory.push({
                id: withdrawal.id,
                type: "withdrawn",
                amount: withdrawal.amount,
                desc: `Withdrawal Request`,
                date: withdrawal.createdAt.toISOString(),
                status: withdrawal.status
            });
        });

        if (referralEarningsAmount > 0) {
            transactionHistory.push({
                id: "referral-bonus",
                type: "earned",
                amount: referralEarningsAmount,
                desc: "Referral Program Commissions",
                date: new Date().toISOString(), // Or use a meaningful date if we track individual commissions
                status: "COMPLETED"
            });
        }

        // Sort unified history by date descending
        transactionHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        // We cap history to recent 50 to avoid massive payloads
        const recentHistory = transactionHistory.slice(0, 50);

        return NextResponse.json({
            stats: {
                currentBalance: Math.max(0, currentBalance), // Prevent negative visual UI
                totalEarnings,
                pendingEarnings,
                withdrawnAmount: lifetimeWithdrawn,
                pendingWithdrawals: pendingWithdrawalDeduction
            },
            history: recentHistory
        });

    } catch (error) {
        console.error("Error fetching merchant wallet data:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
