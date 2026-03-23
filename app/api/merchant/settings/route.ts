export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Public endpoint — returns only the withdrawal method availability flags
export async function GET() {
    try {
        const settings = await prisma.settings.findFirst({
            select: {
                isBkashWithdrawalEnabled: true,
                isNagadWithdrawalEnabled: true,
                isUsdtWithdrawalEnabled: true,
            }
        });

        return NextResponse.json(settings ?? {
            isBkashWithdrawalEnabled: true,
            isNagadWithdrawalEnabled: true,
            isUsdtWithdrawalEnabled: true,
        });
    } catch (error) {
        console.error("Fetch merchant settings error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
