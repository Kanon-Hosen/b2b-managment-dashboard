export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { calculateCommission } from "@/lib/referral";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        const order = await prisma.order.findUnique({
            where: { id },
            include: {
                merchant: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
        });

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        return NextResponse.json(order);
    } catch (error) {
        console.error("Error fetching order detail:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const updateData: any = {};

        if (body.status !== undefined) updateData.status = body.status;
        if (body.adminPaymentDetails !== undefined) updateData.adminPaymentDetails = body.adminPaymentDetails;

        // Support updates from the edit order form
        if (body.productName !== undefined) updateData.productName = body.productName;
        if (body.quantity !== undefined) updateData.quantity = body.quantity;
        if (body.unitPrice !== undefined) updateData.unitPrice = body.unitPrice;
        if (body.profitPercentage !== undefined) updateData.profitPercentage = body.profitPercentage;

        if (body.quantity !== undefined && body.unitPrice !== undefined) {
            updateData.totalAmount = body.quantity * body.unitPrice;
        }

        // If we have totalAmount (either calculated or existing) and profitPercentage, calculate expectedProfit
        if (updateData.totalAmount !== undefined && body.profitPercentage !== undefined) {
            updateData.expectedProfit = updateData.totalAmount * (body.profitPercentage / 100);
        } else if (body.quantity !== undefined && body.unitPrice !== undefined && body.profitPercentage === undefined) {
            // Edge case: if unitPrice/qty changes but profit doesn't (though in form they both send)
            // Realistically the form sends all of them.
        }

        if (body.targetType !== undefined) {
            updateData.allowedMerchants = body.targetType === "specific" && Array.isArray(body.merchantIds) ? body.merchantIds : [];
        }

        const existingOrder = await prisma.order.findUnique({
            where: { id },
            include: { merchant: true }
        });

        if (!existingOrder) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        const order = await prisma.order.update({
            where: { id },
            data: updateData,
        });

        if (
            body.status === "COMPLETED" &&
            existingOrder.status !== "COMPLETED" &&
            existingOrder.merchantId
        ) {
            const merchant = await prisma.user.findUnique({
                where: { id: existingOrder.merchantId },
                select: { referredById: true }
            });

            // Find current commission rate and calculate
            const settings = await prisma.settings.findUnique({ where: { id: "global" } });
            const globalRate = settings?.referralCommissionRate || 0;

            if (merchant?.referredById) {
                const referrer = await (prisma.user.findUnique as any)({
                    where: { id: merchant.referredById },
                    select: { referralCommissionRate: true }
                });

                const merchantSpecificRate = referrer?.referralCommissionRate;
                const commissionRate = merchantSpecificRate !== null && merchantSpecificRate !== undefined ? merchantSpecificRate : globalRate;

                if (commissionRate > 0) {
                    const commission = calculateCommission(order.totalAmount, commissionRate);

                    // Update both: Referrer gets earnings, Merchant marks what they generated
                    await Promise.all([
                        prisma.user.update({
                            where: { id: merchant.referredById },
                            data: {
                                referralEarnings: { increment: commission },
                            }
                        }),
                        (prisma.user as any).update({
                            where: { id: existingOrder.merchantId },
                            data: {
                                generatedCommission: { increment: commission },
                            }
                        })
                    ]);
                }
            }
        }

        return NextResponse.json(order);
    } catch (error) {
        console.error("Error updating order:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        // Check the order exists before deleting
        const existing = await prisma.order.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        await prisma.order.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        // P2025 = record to delete does not exist
        if (error?.code === "P2025") {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }
        console.error("Error deleting order:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
