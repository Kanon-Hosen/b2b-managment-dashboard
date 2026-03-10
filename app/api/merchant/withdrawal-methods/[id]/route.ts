export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { number, label, isDefault } = body;

        const { id } = await params;

        const existing = await prisma.withdrawalMethod.findUnique({
            where: { id },
        });

        if (!existing || existing.userId !== session.userId) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        // If setting as default, unset others
        if (isDefault) {
            await prisma.withdrawalMethod.updateMany({
                where: { userId: session.userId },
                data: { isDefault: false },
            });
        }

        const updated = await prisma.withdrawalMethod.update({
            where: { id },
            data: {
                number: number ?? existing.number,
                label: label ?? existing.label,
                isDefault: isDefault !== undefined ? !!isDefault : existing.isDefault,
            },
        });

        return NextResponse.json(updated);
    } catch (error) {
        console.error("Update withdrawal method error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        const existing = await prisma.withdrawalMethod.findUnique({
            where: { id },
        });

        if (!existing || existing.userId !== session.userId) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        await prisma.withdrawalMethod.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Delete withdrawal method error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
