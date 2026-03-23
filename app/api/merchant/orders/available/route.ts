export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { startOfDay, endOfDay } from "date-fns";

export async function GET() {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch orders that are NOT assigned to any merchant yet
        const orders = await prisma.order.findMany({
            where: {
                merchantId: null,
                status: "ACTIVE" as any,
                OR: [
                    { allowedMerchants: { isEmpty: true } },
                    { allowedMerchants: { has: session.userId } }
                ],
            } as any,
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(orders);
    } catch (error) {
        console.error("Error fetching available orders:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
