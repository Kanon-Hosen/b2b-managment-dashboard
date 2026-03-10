export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/mail";
import { forgotPasswordApiSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

// Generate a random 6-digit OTP
function generateToken() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: NextRequest) {
    try {
        const ip = req.headers.get("x-forwarded-for") || "unknown";
        if (!rateLimit(ip, "forgot-password", 3, 60 * 60 * 1000)) { // Max 3 requests per hour
            return NextResponse.json({ error: "Too many password reset requests. Please try again later." }, { status: 429 });
        }

        const body = await req.json();
        const parsed = forgotPasswordApiSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
        }

        const { email } = parsed.data;
        const normalizedEmail = email.toLowerCase().trim();

        // Check if user exists
        const user = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        });

        if (!user) {
            // Return 200 to prevent email enumeration, but with a mock success message
            return NextResponse.json({ message: "If your email is registered, you will receive a reset code." });
        }

        // Create the token in database
        const token = generateToken();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

        // First delete any existing token for this email to prevent duplicates
        const PasswordResetModel = (prisma as any).passwordResetToken;
        await PasswordResetModel.deleteMany({
            where: { email: user.email },
        });

        await PasswordResetModel.create({
            data: {
                email: user.email,
                token: token,
                expiresAt: expiresAt,
            },
        });

        // Send the email
        const { error } = await sendPasswordResetEmail(user.email, token);

        if (error) {
            console.error("Failed to send email:", error);
            return NextResponse.json({ error: "Failed to send reset email. Please try again." }, { status: 500 });
        }

        return NextResponse.json({ message: "Reset code sent successfully." });

    } catch (error) {
        console.error("Forgot password error:", error);
        return NextResponse.json(
            { error: "An unexpected error occurred." },
            { status: 500 }
        );
    }
}
