export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        const order = await prisma.order.findUnique({
            where: { id },
        });

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        // Security check:
        // 1. Is explicitly assigned to this merchant
        // 2. Is unassigned AND (global OR targeted to this merchant)
        const isAssignedToMe = order.merchantId === session.userId;
        const isGlobal = !order.merchantId && (!(order as any).allowedMerchants || (order as any).allowedMerchants.length === 0);
        const isTargetedToMe = !order.merchantId && (order as any).allowedMerchants && (order as any).allowedMerchants.includes(session.userId);

        if (!isAssignedToMe && !isGlobal && !isTargetedToMe) {
            return NextResponse.json({ error: "Access denied" }, { status: 403 });
        }

        return NextResponse.json(order);
    } catch (error) {
        console.error("Error fetching merchant order detail:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
