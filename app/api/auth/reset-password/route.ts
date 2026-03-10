export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import * as argon2 from "argon2";
import { resetPasswordApiSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
    try {
        const ip = req.headers.get("x-forwarded-for") || "unknown";
        if (!rateLimit(ip, "reset-password", 10, 60 * 1000)) { // Max 10 attempts per minute
            return NextResponse.json({ error: "Too many reset attempts. Please try again later." }, { status: 429 });
        }

        const body = await req.json();
        const parsed = resetPasswordApiSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
        }

        const { email, token, newPassword } = parsed.data;
        const normalizedEmail = email.toLowerCase().trim();

        // Find the token
        const PasswordResetModel = (prisma as any).passwordResetToken;
        const verificationToken = await PasswordResetModel.findUnique({
            where: {
                email_token: {
                    email: normalizedEmail,
                    token: token,
                },
            },
        });

        if (!verificationToken) {
            return NextResponse.json({ error: "Invalid or expired reset code" }, { status: 400 });
        }

        // Check expiration
        if (new Date() > verificationToken.expiresAt) {
            // Clean up expired token
            await PasswordResetModel.delete({
                where: { id: verificationToken.id },
            });
            return NextResponse.json({ error: "Reset code has expired" }, { status: 400 });
        }

        // Token is valid. Hash new password.
        const hashedPassword = await argon2.hash(newPassword);

        // Update user password and clear token in a transaction
        await prisma.$transaction([
            prisma.user.update({
                where: { email: normalizedEmail },
                data: { passwordHash: hashedPassword },
            }),
            PasswordResetModel.delete({
                where: { id: verificationToken.id },
            }),
        ]);

        return NextResponse.json({ message: "Password reset successfully." });

    } catch (error) {
        console.error("Reset password error:", error);
        return NextResponse.json(
            { error: "An unexpected error occurred." },
            { status: 500 }
        );
    }
}
