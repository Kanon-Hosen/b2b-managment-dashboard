import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { OrderStatus } from "@prisma/client";

export async function POST(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { txId, paymentMethod, adminPaymentDetails } = body;

        if (!txId || !paymentMethod) {
            return NextResponse.json({ error: "Transaction ID and Payment Method are required" }, { status: 400 });
        }

        const updatedOrder = await prisma.$transaction(async (tx) => {
            const currentOrder = await tx.order.findUnique({
                where: { id },
            });

            if (!currentOrder) {
                throw new Error("Order not found");
            }

            // Check if the order is already claimed by SOMEONE ELSE
            if (currentOrder.merchantId && currentOrder.merchantId !== session.userId) {
                throw new Error("Order has already been claimed by another merchant");
            }

            // If the order is targeted, check if the current user is in the allowed list
            if (
                !currentOrder.merchantId &&
                (currentOrder as any).allowedMerchants &&
                (currentOrder as any).allowedMerchants.length > 0 &&
                !(currentOrder as any).allowedMerchants.includes(session.userId)
            ) {
                throw new Error("You do not have permission to claim this specific order");
            }

            // If it's not pending payment, it cannot be paid for or claimed
            if ((currentOrder.status as string) !== "PENDING_PAYMENT") {
                throw new Error("Order is no longer available");
            }

            // Claim the order and submit payment atomically
            return await tx.order.update({
                where: { id },
                data: {
                    merchantId: session.userId,
                    txId,
                    paymentMethod,
                    adminPaymentDetails,
                    status: "PAYMENT_SUBMITTED" as any,
                    paymentDate: new Date(),
                } as any,
            });
        });

        return NextResponse.json(updatedOrder);
    } catch (error: any) {
        console.error("Error submitting payment:", error);
        return NextResponse.json(
            { error: error.message || "Internal Server Error" },
            { status: 400 }
        );
    }
}
