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
        
        // Audit: Input Hardening with Zod
        const { orderApiSchema } = await import("@/lib/validations");
        const validatedData = orderApiSchema.safeParse(body);
        
        if (!validatedData.success) {
            return NextResponse.json({ 
                error: "Invalid input data", 
                details: validatedData.error.errors.map(e => e.message) 
            }, { status: 400 });
        }

        const {
            productName,
            quantity,
            unitPrice,
            profitPercentage,
            targetType,
            merchantIds,
        } = validatedData.data;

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

        const searchParams = new URL(request.url).searchParams;
        const page = parseInt(searchParams.get("page") || "1", 10);
        const limit = parseInt(searchParams.get("limit") || "10", 10);
        const search = searchParams.get("search") || "";
        const status = searchParams.get("status") || "all";
        const tab = searchParams.get("tab") || "all";
        const requireApproval = searchParams.get("requireApproval") === "true";
        const requireHistory = searchParams.get("requireHistory") === "true";
        
        const skip = (page - 1) * limit;

        const whereClause: any = { AND: [] };
        
        if (status !== "all") {
            whereClause.AND.push({ status: status });
        }

        if (requireApproval) {
            whereClause.AND.push({
                status: "ACTIVE",
                OR: [
                    { txId: { not: null } },
                    { adminPaymentDetails: { not: null } }
                ]
            });
        }

        if (requireHistory) {
            whereClause.AND.push({
                status: { in: ["COMPLETED", "REJECTED"] },
                OR: [
                    { txId: { not: null } },
                    { adminPaymentDetails: { not: null } }
                ]
            });
        }

        if (tab === "today") {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            whereClause.AND.push({
                createdAt: { gte: today }
            });
        }

        if (search) {
            // First, find merchants matching the search term to include their orders
            const matchedMerchants = await prisma.user.findMany({
                where: {
                    OR: [
                        { name: { contains: search, mode: "insensitive" } },
                        { email: { contains: search, mode: "insensitive" } },
                    ],
                },
                select: { id: true },
            });
            const matchedMerchantIds = matchedMerchants.map((m) => m.id);

            whereClause.AND.push({
                OR: [
                    { id: { contains: search, mode: "insensitive" } },
                    { productName: { contains: search, mode: "insensitive" } },
                    ...(matchedMerchantIds.length > 0
                        ? [
                            { merchantId: { in: matchedMerchantIds } },
                            { allowedMerchants: { hasSome: matchedMerchantIds } },
                        ]
                        : []),
                ],
            });
        }

        // Cleanup empty AND
        if (whereClause.AND.length === 0) {
            delete whereClause.AND;
        }

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where: whereClause,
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
                skip,
                take: limit,
            }),
            prisma.order.count({ where: whereClause })
        ]);

        return NextResponse.json({
            data: orders,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error("Error fetching orders:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
