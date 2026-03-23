export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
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

        const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { kycStatus: true }
        });

        if (user?.kycStatus !== "APPROVED") {
            return NextResponse.json({ error: "Identity verification (KYC) is required to perform this action" }, { status: 403 });
        }

        const settings = await prisma.settings.findFirst();
        
        const isEnabled = 
            (paymentMethod === 'bkash' && (settings?.isBkashEnabled ?? true)) ||
            (paymentMethod === 'nagad' && (settings?.isNagadEnabled ?? true)) ||
            (paymentMethod === 'crypto' && (settings?.isUsdtEnabled ?? true));
            
        if (!isEnabled) {
            return NextResponse.json({ error: `Payment via ${paymentMethod} is currently disabled` }, { status: 400 });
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

            // If it's not active, it cannot be paid for or claimed
            if ((currentOrder.status as string) !== "ACTIVE") {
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
                    status: "ACTIVE" as any,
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
