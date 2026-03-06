import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { WithdrawalStatus } from "@prisma/client";

export async function PATCH(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = params;
        const body = await req.json();
        const { status, txHash, notes } = body;

        if (!status) {
            return NextResponse.json({ error: "Status is required" }, { status: 400 });
        }

        const withdrawal = await prisma.withdrawal.findUnique({
            where: { id },
        });

        if (!withdrawal) {
            return NextResponse.json({ error: "Withdrawal not found" }, { status: 404 });
        }

        // If rejection, refund the merchant balance
        if (status === "REJECTED" && withdrawal.status !== "REJECTED") {
            await prisma.$transaction(async (tx) => {
                await tx.user.update({
                    where: { id: withdrawal.merchantId },
                    data: { balance: { increment: withdrawal.amount } },
                });

                await tx.withdrawal.update({
                    where: { id },
                    data: {
                        status: "REJECTED",
                        notes: notes || withdrawal.notes,
                        processedAt: new Date(),
                    },
                });
            });
        } else {
            // Normal status update (e.g. PENDING -> APPROVED -> COMPLETED)
            await prisma.withdrawal.update({
                where: { id },
                data: {
                    status: status as WithdrawalStatus,
                    txHash: txHash || withdrawal.txHash,
                    notes: notes || withdrawal.notes,
                    processedAt: (status === "COMPLETED" || status === "REJECTED") ? new Date() : withdrawal.processedAt,
                },
            });
        }

        return NextResponse.json({ message: "Withdrawal updated successfully" });
    } catch (error) {
        console.error("Update withdrawal status error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
