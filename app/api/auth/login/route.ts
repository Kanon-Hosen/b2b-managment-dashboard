export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { verifyPassword, createSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { loginApiSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
    try {
        const forwarded = req.headers.get("x-forwarded-for");
        const ip = forwarded ? forwarded.split(/, /)[0] : "unknown";

        if (!rateLimit(ip, "login", 10, 60 * 1000)) { // 10 attempts per minute
            return NextResponse.json({ error: "Too many login attempts. Please try again later." }, { status: 429 });
        }

        const body = await req.json();
        const parsed = loginApiSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
        }

        const { email, password } = parsed.data;
        const normalizedEmail = email.toLowerCase().trim();

        const user = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        });

        if (!user) {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }

        // Check if account is locked
        if (user.lockUntil && user.lockUntil > new Date()) {
            return NextResponse.json({
                error: "Account is temporarily locked. Please try again later."
            }, { status: 403 });
        }

        // Check if account is INACTIVE, REJECTED, or BLOCKED
        const status = user.status as string;
        if (status === "INACTIVE" || status === "REJECTED" || status === "BLOCKED") {
            const errorMsg =
                status === "INACTIVE" ? "Your account is pending admin approval." :
                status === "REJECTED" ? "Your account registration has been rejected." :
                "Your account has been blocked. Please contact support.";
            return NextResponse.json({ error: errorMsg }, { status: 403 });
        }

        const isValid = await verifyPassword(password, user.passwordHash);

        if (!isValid) {
            const attempts = user.loginAttempts + 1;
            let lockUntil = null;

            if (attempts >= 5) {
                lockUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 mins
            }

            await prisma.user.update({
                where: { id: user.id },
                data: {
                    loginAttempts: attempts,
                    lockUntil,
                },
            });

            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }

        // Success - Reset attempts and update login info
        await prisma.user.update({
            where: { id: user.id },
            data: {
                loginAttempts: 0,
                lockUntil: null,
                lastLoginAt: new Date(),
                lastLoginIp: ip,
            },
        });

        // Use new createSession to handle tokens and cookies
        await createSession(user.id, user.role);

        return NextResponse.json({
            message: "Signed in successfully",
            role: user.role
        });
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
