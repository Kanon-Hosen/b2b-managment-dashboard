import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendPinResetEmail } from "@/lib/mail";

export async function POST(req: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { email: true, withdrawalPin: true }
        });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        if (!user.withdrawalPin) {
            return NextResponse.json({ error: "You don't have a PIN set yet." }, { status: 400 });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

        // Delete any existing unused PIN reset tokens for this user
        await (prisma as any).pinResetToken.deleteMany({
            where: { userId: session.userId }
        });

        // Save new token
        await (prisma as any).pinResetToken.create({
            data: {
                userId: session.userId,
                token: otp,
                expiresAt
            }
        });

        // Send email
        const { error } = await sendPinResetEmail(user.email, otp);

        if (error) {
            console.error("Failed to send PIN reset email:", error);
            return NextResponse.json({ error: "Failed to send reset email. Please try again later." }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: "Verification code sent to your email." });
    } catch (error) {
        console.error("Forgot PIN error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
