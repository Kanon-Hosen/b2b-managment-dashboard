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
        
        // Audit: Input Hardening with Zod
        const { withdrawalApiSchema } = await import("@/lib/validations");
        const validatedData = withdrawalApiSchema.safeParse(body);
        
        if (!validatedData.success) {
            return NextResponse.json({ 
                error: "Invalid input data", 
                details: validatedData.error.errors.map(e => e.message) 
            }, { status: 400 });
        }

        const { amount, methodId, pin } = validatedData.data;
        const notes = body.notes; // Optional field

        // Fetch settings and method first to handle currency conversion
        const [settings, method, user] = await Promise.all([
            prisma.settings.findFirst(),
            methodId === "CRYPTO" ? null : prisma.withdrawalMethod.findUnique({ where: { id: methodId } }),
            prisma.user.findUnique({
                where: { id: session.userId },
                select: { kycStatus: true, withdrawalPin: true, walletAddress: true, walletNetwork: true }
            })
        ]);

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

        const rate = settings?.usdtToBdtRate ?? 120;
        const bdtMin = settings?.minWithdrawalAmount ?? 10;
        
        let finalMethodType = "";
        let finalMethodNumber = "";
        let isUsdt = false;

        if (methodId === "CRYPTO") {
            if (!settings?.isUsdtWithdrawalEnabled) {
                return NextResponse.json({ error: "USDT withdrawals are currently disabled" }, { status: 400 });
            }
            if (!user?.walletAddress || !user?.walletNetwork) {
                return NextResponse.json({ error: "Crypto wallet not configured in profile" }, { status: 400 });
            }
            isUsdt = true;
            finalMethodType = "USDT";
            finalMethodNumber = `${user.walletNetwork} - ${user.walletAddress}`;
        } else {
            if (!method || method.userId !== session.userId) {
                return NextResponse.json({ error: "Invalid withdrawal method" }, { status: 400 });
            }
            const isMethodEnabled = 
                (method.type === 'BKASH' && (settings?.isBkashWithdrawalEnabled ?? true)) ||
                (method.type === 'NAGAD' && (settings?.isNagadWithdrawalEnabled ?? true)) ||
                (method.type === 'USDT' && (settings?.isUsdtWithdrawalEnabled ?? true));
                
            if (!isMethodEnabled) {
                return NextResponse.json({ error: `Withdrawals via ${method.type} are currently disabled` }, { status: 400 });
            }
            isUsdt = method.type === "USDT";
            finalMethodType = method.type;
            finalMethodNumber = method.number;
        }

        // Convert amount to BDT if USDT was selected
        const inputAmount = parseFloat(String(amount));
        const withdrawalAmountBDT = isUsdt ? inputAmount * rate : inputAmount;
        const roundedAmountBDT = Math.round(withdrawalAmountBDT * 100) / 100;

        // Validation against minimum (always in BDT)
        if (isNaN(roundedAmountBDT) || roundedAmountBDT < bdtMin) {
            const minLabel = isUsdt ? `$${(bdtMin / rate).toFixed(2)} USDT` : `৳${bdtMin.toFixed(2)}`;
            return NextResponse.json({ error: `Minimum withdrawal amount is ${minLabel}` }, { status: 400 });
        }

        const safeNotes = notes ? String(notes).slice(0, 500) : null;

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

            if (derivedBalance < roundedAmountBDT) {
                throw new Error("Insufficient balance");
            }

            return await tx.withdrawal.create({
                data: {
                    merchantId: session.userId,
                    amount: roundedAmountBDT,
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
