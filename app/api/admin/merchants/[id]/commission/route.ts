import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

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
        
        const { referralCommissionRate } = body;

        // If referralCommissionRate is null, it means we use global settings
        // If it's a number, it's a specific rate for this merchant
        
        await (prisma.user.update as any)({
            where: { id },
            data: {
                referralCommissionRate: referralCommissionRate !== undefined ? referralCommissionRate : undefined
            }
        });

        revalidatePath("/admin/merchants");

        return NextResponse.json({ success: true, message: "Referral commission updated successfully" });
    } catch (error) {
        console.error("Error updating merchant commission:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
