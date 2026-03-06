import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const merchant = await prisma.user.findUnique({
            where: { id: session.userId },
            select: {
                id: true,
                name: true,
                email: true,
                walletAddress: true,
                walletNetwork: true,
                walletQrUrl: true,
                balance: true,
            },
        });

        if (!merchant) {
            return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
        }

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
        const { name, walletAddress, walletNetwork, walletQrUrl } = body;

        const updatedMerchant = await prisma.user.update({
            where: { id: session.userId },
            data: {
                name,
                walletAddress,
                walletNetwork,
                walletQrUrl,
            },
        });

        return NextResponse.json(updatedMerchant);
    } catch (error) {
        console.error("Update merchant profile error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
