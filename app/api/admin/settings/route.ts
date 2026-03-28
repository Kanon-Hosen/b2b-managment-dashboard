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

        let qrCodeUrl = adminQrCodeUrl;
        if (adminQrCodeUrl && adminQrCodeUrl.startsWith("data:image")) {
            const { uploadImage } = await import("@/lib/cloudinary");
            qrCodeUrl = await uploadImage(adminQrCodeUrl, "settings");
        }

        // Ensure we always update the "global" settings record
        const settings = await (prisma.settings.upsert as any)({
            where: { id: "global" },
            update: {
                platformName,
                minWithdrawalAmount,
                adminWalletAddress,
                adminWalletCurrency,
                adminQrCodeUrl: qrCodeUrl,
                bkashNumber,
                bkashType,
                nagadNumber,
                nagadType,
                usdtToBdtRate,
                telegramUrl,
                whatsappUrl,
                referralCommissionRate,
                isBkashEnabled,
                isNagadEnabled,
                isUsdtEnabled,
                isBkashWithdrawalEnabled,
                isNagadWithdrawalEnabled,
                isUsdtWithdrawalEnabled,
                registrationBonus
            },
            create: {
                id: "global",
                platformName: platformName || "Merchant Platform",
                minWithdrawalAmount: minWithdrawalAmount || 10.0,
                adminWalletAddress,
                adminWalletCurrency,
                adminQrCodeUrl: qrCodeUrl,
                bkashNumber,
                bkashType: bkashType || 'SEND_MONEY',
                nagadNumber,
                nagadType: nagadType || 'SEND_MONEY',
                usdtToBdtRate: usdtToBdtRate || 120.0,
                telegramUrl,
                whatsappUrl,
                referralCommissionRate: referralCommissionRate || 0.0,
                isBkashEnabled: isBkashEnabled ?? true,
                isNagadEnabled: isNagadEnabled ?? true,
                isUsdtEnabled: isUsdtEnabled ?? true,
                isBkashWithdrawalEnabled: isBkashWithdrawalEnabled ?? true,
                isNagadWithdrawalEnabled: isNagadWithdrawalEnabled ?? true,
                isUsdtWithdrawalEnabled: isUsdtWithdrawalEnabled ?? true,
                registrationBonus: registrationBonus ?? 0.0
            }
        });

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error updating settings:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
