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
        const userCount = await prisma.user.count();

        if (userCount > 0) {
            const normalizedReferralCode = referralCode?.startsWith('REF-') ? referralCode : `REF-${referralCode}`;
            const referrer = await prisma.user.findFirst({
                where: {
                    OR: [
                        { referralCode: referralCode },
                        { referralCode: normalizedReferralCode }
                    ]
                }
            });

            if (!referrer) {
                return NextResponse.json({ error: "Invalid referral code" }, { status: 400 });
            }
            referredById = referrer.id;
        }

        const generatedReferralCode = generateReferralCode();

        const user = await prisma.user.create({
            data: {
                name,
                email: normalizedEmail,
                passwordHash,
                referralCode: generatedReferralCode,
                referredById,
                role: userCount === 0 ? "ADMIN" : "MERCHANT",
                status: userCount === 0 ? "ACTIVE" : "INACTIVE",
            },
        });

        if (userCount === 0) {
            const existingSettings = await prisma.settings.findFirst();
            if (!existingSettings) {
                await prisma.settings.create({
                    data: {
                        id: "global",
                        platformName: "PayAdmin Console",
                        minWithdrawalAmount: 10.0,
                        bkashType: "SEND_MONEY",
                        nagadType: "SEND_MONEY",
                        usdtToBdtRate: 120.0,
                        referralCommissionRate: 0.0,
                        isBkashEnabled: true,
                        isNagadEnabled: true,
                        isUsdtEnabled: true,
                        isBkashWithdrawalEnabled: true,
                        isNagadWithdrawalEnabled: true,
                        isUsdtWithdrawalEnabled: true,
                        registrationBonus: 0.0
                    } as any
                });
            }
        }

        return NextResponse.json({
            message: "Merchant registered successfully",
            userId: user.id
        });
    } catch (error) {
        console.error("Registration error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
