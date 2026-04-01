export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const resolvedParams = await params;
        const merchantId = resolvedParams.id;
        const body = await req.json();
        const { status } = body;

        if (!["ACTIVE", "INACTIVE", "BLOCKED", "REJECTED"].includes(status)) {
            return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
        }

        const merchant = await prisma.user.findUnique({
            where: { id: merchantId },
        });

        if (!merchant || merchant.role !== "MERCHANT") {
            return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
        }

        const updatedMerchant = await prisma.user.update({
            where: { id: merchantId },
            data: { status },
            select: {
                id: true,
                status: true,
            }
        });

        return NextResponse.json({
            message: `Merchant status updated to ${status}`,
            merchant: updatedMerchant,
        });
    } catch (error) {
        console.error("Error updating merchant status:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
