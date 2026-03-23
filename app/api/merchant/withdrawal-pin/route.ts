export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

// GET: Check if merchant has a PIN set
export async function GET() {
    try {
        const session = await getSession();
        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { withdrawalPin: true }
        });

        return NextResponse.json({ hasPIN: !!user?.withdrawalPin });
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST: Set or change the withdrawal PIN
export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { pin, currentPin } = await req.json();

        if (!pin || !/^\d{4}$/.test(pin)) {
            return NextResponse.json({ error: "PIN must be exactly 4 digits" }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { withdrawalPin: true }
        });

        // If PIN already exists, require current PIN to change it
        if (user?.withdrawalPin) {
            if (!currentPin) {
                return NextResponse.json({ error: "Current PIN is required to change PIN" }, { status: 400 });
            }
            const isValid = await bcrypt.compare(currentPin, user.withdrawalPin);
            if (!isValid) {
                return NextResponse.json({ error: "Current PIN is incorrect" }, { status: 400 });
            }
        }

        const hashedPin = await bcrypt.hash(pin, 10);
        await (prisma.user.update as any)({
            where: { id: session.userId },
            data: { withdrawalPin: hashedPin }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Set withdrawal PIN error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
