import { NextResponse } from "next/server";
import { verifyPassword, createSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email },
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
        const forwarded = req.headers.get("x-forwarded-for");
        const ip = forwarded ? forwarded.split(/, /)[0] : "unknown";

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
