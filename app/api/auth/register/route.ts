export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { registerApiSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";
import { generateReferralCode } from "@/lib/referral";

export async function POST(req: Request) {
    try {
        const ip = req.headers.get("x-forwarded-for") || "unknown";
        if (!rateLimit(ip, "register", 5, 60 * 60 * 1000)) { // 5 accounts per hour
            return NextResponse.json({ error: "Too many registration attempts from this IP" }, { status: 429 });
        }

        const body = await req.json();
        const parsed = registerApiSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
        }

        const { name, email, password, referralCode } = parsed.data;
        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        });

        if (existingUser) {
            return NextResponse.json({ error: "Email already registered" }, { status: 400 });
        }

        const passwordHash = await hashPassword(password);

        let referredById = null;
        if (referralCode) {
            const referrer = await (prisma.user.findFirst as any)({
                where: { referralCode }
            });
            if (referrer) {
                referredById = referrer.id;
            }
        }

        const generatedReferralCode = generateReferralCode();

        const user = await (prisma.user.create as any)({
            data: {
                name,
                email: normalizedEmail,
                passwordHash,
                referralCode: generatedReferralCode,
                referredById,
                role: "MERCHANT",
            },
        });

        return NextResponse.json({
            message: "Merchant registered successfully",
            userId: user.id
        });
    } catch (error) {
        console.error("Registration error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
