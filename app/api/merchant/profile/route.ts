import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateReferralCode } from "@/lib/referral";
import { updateProfileApiSchema } from "@/lib/validations";

export async function GET() {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const merchantRecord = await prisma.user.findUnique({
            where: { id: session.userId },
            select: {
                id: true,
                name: true,
                email: true,
                walletAddress: true,
                walletNetwork: true,
                walletQrUrl: true,
                status: true,
                referralCode: true,
                referralEarnings: true,
                phone: true,
                kycStatus: true,
                kycFullName: true,
                kycType: true,
                kycDocumentNumber: true,
                kycFrontImage: true,
                kycBackImage: true,
                kycSelfieImage: true,
                kycSubmittedAt: true,
                kycNotes: true,
                registrationBonus: true,
                orders: {
                    where: { status: "COMPLETED" },
                    select: { totalAmount: true, expectedProfit: true }
                },
                withdrawals: {
                    where: { status: { not: "REJECTED" } },
                    select: { amount: true }
                },
                referrals: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        kycStatus: true,
                        generatedCommission: true,
                        createdAt: true
                    },
                    orderBy: { createdAt: "desc" }
                }
            } as any,
        });

        if (!merchantRecord) {
            return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
        }

        // Auto-generate referral code if it's missing (for existing users)
        if (!merchantRecord.referralCode) {
            const generatedCode = generateReferralCode();
            await (prisma.user.update as any)({
                where: { id: session.userId },
                data: { referralCode: generatedCode }
            });
            (merchantRecord as any).referralCode = generatedCode;
        }

        const totalInvestment = ((merchantRecord as any).orders as any[]).reduce((sum: number, o: any) => sum + (o.totalAmount || 0), 0);
        const totalProfit = ((merchantRecord as any).orders as any[]).reduce((sum: number, o: any) => sum + (o.expectedProfit || 0), 0);
        const totalWithdrawals = ((merchantRecord as any).withdrawals as any[]).reduce((sum: number, w: any) => sum + (w.amount || 0), 0);

        const { orders, withdrawals, ...merchantParams } = merchantRecord as any;

        const merchant = {
            ...merchantParams,
            totalOrders: orders.length,
            totalVolume: totalInvestment,
            totalProfit: totalProfit,
            balance: totalInvestment + totalProfit + (merchantParams.referralEarnings || 0) + (merchantParams.registrationBonus || 0) - totalWithdrawals
        };

        return NextResponse.json(merchant);
    } catch (error) {
        console.error("Fetch merchant profile error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const parsed = updateProfileApiSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
        }

        const { name, phone, walletAddress, walletNetwork, walletQrUrl } = parsed.data;

        let qrCodeUrl = walletQrUrl;
        if (walletQrUrl && walletQrUrl.startsWith("data:image")) {
            const { uploadImage } = await import("@/lib/cloudinary");
            qrCodeUrl = await uploadImage(walletQrUrl, "merchants");
        }

        const updatedMerchant = await (prisma.user.update as any)({
            where: { id: session.userId },
            data: {
                name,
                phone,
                walletAddress,
                walletNetwork,
                walletQrUrl: qrCodeUrl,
            },
            select: {
                id: true,
                name: true,
                phone: true,
                walletAddress: true,
                walletNetwork: true,
                walletQrUrl: true,
            }
        });

        return NextResponse.json(updatedMerchant);
    } catch (error) {
        console.error("Update merchant profile error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
