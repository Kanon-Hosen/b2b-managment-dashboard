export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const withdrawals = await prisma.withdrawal.findMany({
            take: 1000,
            include: {
                merchant: {
                    select: {
                        name: true,
                        email: true,
                    }
                }
            },
            orderBy: { createdAt: "desc" },
        });

        // Flatten the data for easier consumption by the table
        const formattedWithdrawals = withdrawals.map(w => ({
            ...w,
            merchantName: w.merchant.name,
            merchantEmail: w.merchant.email,
        }));

        return NextResponse.json(formattedWithdrawals);
    } catch (error) {
        console.error("Fetch all withdrawals error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
