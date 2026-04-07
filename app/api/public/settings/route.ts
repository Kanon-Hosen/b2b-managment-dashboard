export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Public endpoint — no auth required — for displaying bonus info on register page
export async function GET() {
    try {
        const settings = await (prisma.settings.findFirst as any)({
            select: {
                registrationBonus: true,
                platformName: true,
                platformDescription: true,
                platformKeywords: true,
            },
        });
        return NextResponse.json({
            registrationBonus: (settings as any)?.registrationBonus ?? 0,
            platformName: settings?.platformName ?? "Merchant Platform",
            platformDescription: settings?.platformDescription ?? "",
            platformKeywords: settings?.platformKeywords ?? "",
        });
    } catch (error) {
        console.error("Public settings error:", error);
        return NextResponse.json({ 
            registrationBonus: 0, 
            platformName: "Merchant Platform",
            platformDescription: "",
            platformKeywords: "",
        });
    }
}
