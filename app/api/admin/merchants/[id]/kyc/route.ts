import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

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
        const { status, notes } = body;

        if (!["APPROVED", "REJECTED"].includes(status)) {
            return NextResponse.json({ error: "Invalid status" }, { status: 400 });
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: {
                kycStatus: status,
                kycNotes: notes || null,
                // If KYC is approved, set merchant status to ACTIVE if it was INACTIVE
                status: status === "APPROVED" ? "ACTIVE" : undefined,
            },
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error("Admin KYC update error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
