export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const {
            productName,
            quantity,
            unitPrice,
            profitPercentage,
            targetType,
            merchantIds,
        } = body;

        const totalAmount = quantity * unitPrice;
        const expectedProfit = totalAmount * (profitPercentage / 100);

        // Create a single order, either global or targeted
        const order = await prisma.order.create({
            data: {
                productName,
                quantity,
                unitPrice,
                totalAmount,
                profitPercentage,
                expectedProfit,
                status: "ACTIVE",
                // Set allowedMerchants if specific merchants were targeted
                allowedMerchants: targetType === "specific" && Array.isArray(merchantIds) ? merchantIds : [],
                // merchantId is naturally null (unassigned)
            },
        });

        return NextResponse.json(order);
    } catch (error: any) {
        console.error("Error creating order:", error);
        // Better error message for foreign key violation
        if (error.code === 'P2003') {
            return NextResponse.json({
                error: "One or more selected merchants do not exist in the database."
            }, { status: 400 });
        }
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function GET(request: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const orders = await prisma.order.findMany({
            include: {
                merchant: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(orders);
    } catch (error) {
        console.error("Error fetching orders:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
