export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { WithdrawalMethodTypes, type WithdrawalMethodType } from "@/lib/types";

export async function GET() {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const [user, methods, settings] = await Promise.all([
            prisma.user.findUnique({
                where: { id: session.userId },
                select: { walletNetwork: true, walletAddress: true }
            }),
            prisma.withdrawalMethod.findMany({
                where: { userId: session.userId },
                orderBy: { createdAt: "desc" },
            }),
            prisma.settings.findFirst()
        ]);

        const allMethods = [...methods];
        if (user?.walletAddress && user?.walletNetwork) {
            allMethods.push({
                id: "CRYPTO",
                userId: session.userId,
                type: "USDT",
                number: `${user.walletNetwork} - ${user.walletAddress}`,
                label: "Crypto Wallet (Profile)",
                isDefault: false,
                createdAt: new Date()
            } as any);
        }

        return NextResponse.json({
            methods: allMethods,
            settings: {
                isBkashEnabled: settings?.isBkashWithdrawalEnabled ?? true,
                isNagadEnabled: settings?.isNagadWithdrawalEnabled ?? true,
                isUsdtEnabled: settings?.isUsdtWithdrawalEnabled ?? true,
                minWithdrawalAmount: settings?.minWithdrawalAmount ?? 10,
                usdtToBdtRate: settings?.usdtToBdtRate ?? 120,
            }
        });
    } catch (error) {
        console.error("Fetch withdrawal methods error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { type, number, label, isDefault } = body;

        if (!type || !number) {
            return NextResponse.json({ error: "Type and number are required" }, { status: 400 });
        }

        // Validate type
        if (!WithdrawalMethodTypes.includes(type as WithdrawalMethodType)) {
            return NextResponse.json({ error: "Invalid withdrawal method type" }, { status: 400 });
        }

        // If this is set as default, unset others first
        if (isDefault) {
            await prisma.withdrawalMethod.updateMany({
                where: { userId: session.userId },
                data: { isDefault: false },
            });
        }

        const method = await prisma.withdrawalMethod.create({
            data: {
                userId: session.userId,
                type: type as WithdrawalMethodType,
                number,
                label,
                isDefault: !!isDefault,
            },
        });

        return NextResponse.json(method);
    } catch (error) {
        console.error("Create withdrawal method error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
