import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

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
        const { amount, methodId, notes } = body;

        if (!amount || !methodId) {
            return NextResponse.json({ error: "Amount and method are required" }, { status: 400 });
        }

        const withdrawalAmount = parseFloat(amount);
        if (isNaN(withdrawalAmount) || withdrawalAmount <= 0) {
            return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
        }

        // Fetch merchant to check balance
        const merchant = await prisma.user.findUnique({
            where: { id: session.userId },
        });

        if (!merchant) {
            return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
        }

        if (merchant.balance < withdrawalAmount) {
            return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
        }

        // Fetch selected withdrawal method
        const method = await prisma.withdrawalMethod.findUnique({
            where: { id: methodId },
        });

        if (!method || method.userId !== session.userId) {
            return NextResponse.json({ error: "Invalid withdrawal method" }, { status: 400 });
        }

        // Create withdrawal and deduct balance in a transaction
        const withdrawal = await prisma.$transaction(async (tx) => {
            // Deduct balance
            await tx.user.update({
                where: { id: session.userId },
                data: { balance: { decrement: withdrawalAmount } },
            });

            // Create withdrawal
            // Explicitly cast to address persistent IDE sync issues after schema updates
            const withdrawalData = {
                merchant: { connect: { id: session.userId } },
                amount: withdrawalAmount,
                methodType: method.type,
                methodNumber: method.number,
                notes,
                status: "PENDING",
            } as any;

            return await tx.withdrawal.create({
                data: withdrawalData,
            });
        });

        return NextResponse.json(withdrawal);
    } catch (error) {
        console.error("Create withdrawal error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
