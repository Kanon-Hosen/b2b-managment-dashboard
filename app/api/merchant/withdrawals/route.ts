export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function GET() {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const withdrawals = await prisma.withdrawal.findMany({
            where: { merchantId: session.userId },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(withdrawals);
    } catch (error) {
        console.error("Fetch withdrawals error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { amount, methodId, notes, pin } = body;

        if (!amount || !methodId) {
            return NextResponse.json({ error: "Amount and method are required" }, { status: 400 });
        }

        const withdrawalAmount = Math.round(parseFloat(amount) * 100) / 100;

        // Fetch the dynamic minimum from admin settings
        const globalSettings = await prisma.settings.findFirst();
        const minWithdrawal = globalSettings?.minWithdrawalAmount ?? 10;

        if (isNaN(withdrawalAmount) || withdrawalAmount < minWithdrawal) {
            return NextResponse.json({ error: `Minimum withdrawal amount is ৳${minWithdrawal.toFixed(2)}` }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { kycStatus: true, withdrawalPin: true }
        });

        if (user?.kycStatus !== "APPROVED") {
            return NextResponse.json({ error: "Identity verification (KYC) is required to perform withdrawals" }, { status: 403 });
        }

        // PIN verification
        if (!user?.withdrawalPin) {
            return NextResponse.json({ error: "You must set a withdrawal PIN before submitting a request" }, { status: 403 });
        }
        if (!pin) {
            return NextResponse.json({ error: "Withdrawal PIN is required" }, { status: 400 });
        }
        const isPinValid = await bcrypt.compare(String(pin), user.withdrawalPin);
        if (!isPinValid) {
            return NextResponse.json({ error: "Incorrect withdrawal PIN" }, { status: 400 });
        }

        const safeNotes = notes ? String(notes).slice(0, 500) : null;

        // Fetch selected withdrawal method early validation
        let finalMethodType = "";
        let finalMethodNumber = "";

        if (methodId === "CRYPTO") {
            const [settings, user] = await Promise.all([
                prisma.settings.findFirst(),
                prisma.user.findUnique({ where: { id: session.userId }, select: { walletAddress: true, walletNetwork: true } })
            ]);

            if (!settings?.isUsdtWithdrawalEnabled) {
                return NextResponse.json({ error: "USDT withdrawals are currently disabled" }, { status: 400 });
            }
            if (!user?.walletAddress || !user?.walletNetwork) {
                return NextResponse.json({ error: "Crypto wallet not configured in profile" }, { status: 400 });
            }

            finalMethodType = "USDT";
            finalMethodNumber = `${user.walletNetwork} - ${user.walletAddress}`;
        } else {
            const [method, settings] = await Promise.all([
                prisma.withdrawalMethod.findUnique({
                    where: { id: methodId },
                }),
                prisma.settings.findFirst()
            ]);

            if (!method || method.userId !== session.userId) {
                return NextResponse.json({ error: "Invalid withdrawal method" }, { status: 400 });
            }

            const isEnabled = 
                (method.type === 'BKASH' && (settings?.isBkashWithdrawalEnabled ?? true)) ||
                (method.type === 'NAGAD' && (settings?.isNagadWithdrawalEnabled ?? true)) ||
                (method.type === 'USDT' && (settings?.isUsdtWithdrawalEnabled ?? true));
                
            if (!isEnabled) {
                return NextResponse.json({ error: `Withdrawals via ${method.type} are currently disabled` }, { status: 400 });
            }

            finalMethodType = method.type;
            finalMethodNumber = method.number;
        }

        // Execute dynamic balance check and withdrawal creation natively inside an ACID transaction to prevent concurrent double-spend
        const withdrawal = await prisma.$transaction(async (tx) => {
            const [merchantOrders, merchantWithdrawals, merchantUser] = await Promise.all([
                tx.order.findMany({
                    where: { merchantId: session.userId, status: "COMPLETED" },
                    select: { totalAmount: true, expectedProfit: true }
                }),
                tx.withdrawal.findMany({
                    where: { merchantId: session.userId, status: { in: ["PENDING", "APPROVED", "COMPLETED"] } },
                    select: { amount: true }
                }),
                tx.user.findUnique({
                    where: { id: session.userId },
                    select: { referralEarnings: true, registrationBonus: true }
                })
            ]);

            const totalEarned = merchantOrders.reduce((sum, o) => sum + o.totalAmount + o.expectedProfit, 0);
            const totalWithdrawnAndPending = merchantWithdrawals.reduce((sum, w) => sum + w.amount, 0);
            const bonusBalance = (merchantUser?.referralEarnings || 0) + (merchantUser?.registrationBonus || 0);
            const derivedBalance = Math.round((totalEarned + bonusBalance - totalWithdrawnAndPending) * 100) / 100;

            if (derivedBalance < withdrawalAmount) {
                throw new Error("Insufficient balance");
            }

            return await tx.withdrawal.create({
                data: {
                    merchantId: session.userId,
                    amount: withdrawalAmount,
                    methodType: finalMethodType,
                    methodNumber: finalMethodNumber,
                    notes: safeNotes,
                    status: "PENDING",
                } as any,
            });
        });

        return NextResponse.json(withdrawal);
    } catch (error) {
        console.error("Create withdrawal error:", error);
        // Surface known business-logic errors to the client with proper status codes
        if (error instanceof Error && error.message === "Insufficient balance") {
            return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
        }
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
