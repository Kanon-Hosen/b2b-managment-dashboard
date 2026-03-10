export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { WithdrawalStatus } from "@prisma/client";

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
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

        if (withdrawal.status === "COMPLETED" || withdrawal.status === "REJECTED") {
            return NextResponse.json({ error: "Withdrawal is already finalized" }, { status: 400 });
        }

        // Enforce data sanitization on admin inputs
        const safeNotes = notes ? String(notes).slice(0, 500) : withdrawal.notes;
        const safeTxHash = txHash ? String(txHash).slice(0, 255) : withdrawal.txHash;

        // If rejection, mark as REJECTED. The dynamic balance calculation naturally "refunds" 
        // this amount by excluding REJECTED withdrawals from the total withdrawn sum.
        if (status === "REJECTED") {
            await prisma.withdrawal.update({
                where: { id },
                data: {
                    status: "REJECTED",
                    notes: safeNotes,
                    processedAt: new Date(),
                },
            });
        } else {
            // Normal status update (e.g. PENDING -> APPROVED -> COMPLETED)
            await prisma.withdrawal.update({
                where: { id },
                data: {
                    status: status as WithdrawalStatus,
                    txHash: safeTxHash,
                    notes: safeNotes,
                    processedAt: (status === "COMPLETED") ? new Date() : withdrawal.processedAt,
                },
            });
        }

        return NextResponse.json({ message: "Withdrawal updated successfully" });
    } catch (error) {
        console.error("Update withdrawal status error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
