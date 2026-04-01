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

        // If approving KYC, credit the registration bonus (only once, idempotent)
        let bonusToCredit = 0;
        if (status === "APPROVED") {
            const [settings, merchant] = await Promise.all([
                prisma.settings.findFirst(),
                prisma.user.findUnique({ where: { id }, select: { registrationBonus: true } })
            ]);
            if (
                settings?.registrationBonus &&
                settings.registrationBonus > 0 &&
                (merchant?.registrationBonus ?? 0) === 0
            ) {
                bonusToCredit = settings.registrationBonus;
            }
        }

        const updatedUser = await (prisma.user.update as any)({
            where: { id },
            data: {
                kycStatus: status,
                kycNotes: notes || null,
                status: status === "APPROVED" ? "ACTIVE" : undefined,
                ...(bonusToCredit > 0 && { registrationBonus: bonusToCredit }),
            },
            select: {
                id: true,
                kycStatus: true,
                status: true,
            }
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error("Admin KYC update error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
