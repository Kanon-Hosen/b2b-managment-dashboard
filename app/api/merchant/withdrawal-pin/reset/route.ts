import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { code, newPin } = await req.json();

        if (!code || code.length !== 6) {
            return NextResponse.json({ error: "A valid 6-digit code is required" }, { status: 400 });
        }

        if (!newPin || !/^\d{4}$/.test(newPin)) {
            return NextResponse.json({ error: "New PIN must be exactly 4 digits" }, { status: 400 });
        }

        // Find the token
        const resetToken = await (prisma as any).pinResetToken.findFirst({
            where: {
                userId: session.userId,
                token: code,
                expiresAt: { gt: new Date() } // Ensures it's not expired
            }
        });

        if (!resetToken) {
            return NextResponse.json({ error: "Invalid or expired verification code" }, { status: 400 });
        }

        // Hash the new PIN
        const hashedPin = await bcrypt.hash(newPin, 10);

        // Update the user's PIN and delete the reset tokens
        await prisma.$transaction([
            prisma.user.update({
                where: { id: session.userId },
                data: { withdrawalPin: hashedPin } as any
            }),
            (prisma as any).pinResetToken.deleteMany({
                where: { userId: session.userId }
            })
        ]);

        return NextResponse.json({ success: true, message: "PIN reset successfully." });
    } catch (error) {
        console.error("Reset PIN error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
