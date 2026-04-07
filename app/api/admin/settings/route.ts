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
            platformDescription,
            platformKeywords,
            minWithdrawalAmount,
            adminWalletAddress,
            adminWalletCurrency,
            bkashNumber,
            bkashType,
            nagadNumber,
            nagadType,
            usdtToBdtRate,
            telegramUrl,
            whatsappUrl,
            referralCommissionRate,
            adminQrCodeUrl,
            isBkashEnabled,
            isNagadEnabled,
            isUsdtEnabled,
            isBkashWithdrawalEnabled,
            isNagadWithdrawalEnabled,
            isUsdtWithdrawalEnabled,
            registrationBonus
        } = body;

        // Parse numbers to ensure Prisma receiving correctly typed data
        const parsedMinWithdrawal = parseFloat(String(minWithdrawalAmount || 10));
        const parsedUsdtRate = parseFloat(String(usdtToBdtRate || 120));
        const parsedCommission = parseFloat(String(referralCommissionRate || 0));
        const parsedBonus = parseFloat(String(registrationBonus || 0));

        let qrCodeUrl = adminQrCodeUrl;
        if (adminQrCodeUrl && adminQrCodeUrl.startsWith("data:image")) {
            const { uploadImage } = await import("@/lib/cloudinary");
            qrCodeUrl = await uploadImage(adminQrCodeUrl, "settings");
        }

        // Ensure we always update the "global" settings record
        const settings = await prisma.settings.upsert({
            where: { id: "global" },
                update: {
                    platformName,
                    platformDescription,
                    platformKeywords,
                    minWithdrawalAmount: parsedMinWithdrawal,
                    adminWalletAddress,
                    adminWalletCurrency,
                    adminQrCodeUrl: qrCodeUrl,
                    bkashNumber,
                    bkashType: bkashType as any,
                    nagadNumber,
                    nagadType: nagadType as any,
                    usdtToBdtRate: parsedUsdtRate,
                    telegramUrl,
                    whatsappUrl,
                    referralCommissionRate: parsedCommission,
                    isBkashEnabled,
                    isNagadEnabled,
                    isUsdtEnabled,
                    isBkashWithdrawalEnabled,
                    isNagadWithdrawalEnabled,
                    isUsdtWithdrawalEnabled,
                    registrationBonus: parsedBonus
                } as any,
                create: {
                    id: "global",
                    platformName: platformName || "Merchant Platform",
                    platformDescription,
                    platformKeywords,
                    minWithdrawalAmount: parsedMinWithdrawal,
                    adminWalletAddress,
                    adminWalletCurrency,
                    adminQrCodeUrl: qrCodeUrl,
                    bkashNumber,
                    bkashType: (bkashType as any) || 'SEND_MONEY',
                    nagadNumber,
                    nagadType: (nagadType as any) || 'SEND_MONEY',
                    usdtToBdtRate: parsedUsdtRate,
                    telegramUrl,
                    whatsappUrl,
                    referralCommissionRate: parsedCommission,
                    isBkashEnabled: isBkashEnabled ?? true,
                    isNagadEnabled: isNagadEnabled ?? true,
                    isUsdtEnabled: isUsdtEnabled ?? true,
                    isBkashWithdrawalEnabled: isBkashWithdrawalEnabled ?? true,
                    isNagadWithdrawalEnabled: isNagadWithdrawalEnabled ?? true,
                    isUsdtWithdrawalEnabled: isUsdtWithdrawalEnabled ?? true,
                    registrationBonus: parsedBonus
                } as any
        });

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error updating settings:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
