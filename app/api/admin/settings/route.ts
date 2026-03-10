export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const settings = await prisma.settings.findFirst();

        return NextResponse.json(settings || {});
    } catch (error) {
        console.error("Error fetching settings:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const {
            platformName,
            minWithdrawalAmount,
            adminWalletAddress,
            adminWalletCurrency,
            bkashNumber,
            bkashType,
            nagadNumber,
            nagadType,
            usdtToBdtRate,
            telegramUrl,
            whatsappUrl
        } = body;

        // Ensure we always update the "global" settings record
        const settings = await prisma.settings.upsert({
            where: { id: "global" },
            update: {
                platformName,
                minWithdrawalAmount,
                adminWalletAddress,
                adminWalletCurrency,
                bkashNumber,
                bkashType,
                nagadNumber,
                nagadType,
                usdtToBdtRate,
                telegramUrl,
                whatsappUrl
            },
            create: {
                id: "global",
                platformName: platformName || "Merchant Platform",
                minWithdrawalAmount: minWithdrawalAmount || 10.0,
                adminWalletAddress,
                adminWalletCurrency,
                bkashNumber,
                bkashType: bkashType || 'SEND_MONEY',
                nagadNumber,
                nagadType: nagadType || 'SEND_MONEY',
                usdtToBdtRate: usdtToBdtRate || 120.0,
                telegramUrl,
                whatsappUrl
            }
        });

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error updating settings:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
