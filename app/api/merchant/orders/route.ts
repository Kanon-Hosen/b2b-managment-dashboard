export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const searchParams = new URL(request.url).searchParams;
        const page = parseInt(searchParams.get("page") || "1", 10);
        const limit = parseInt(searchParams.get("limit") || "10", 10);
        const search = searchParams.get("search") || "";
        const status = searchParams.get("status") || "all";
        const skip = (page - 1) * limit;

        const whereClause: any = { merchantId: session.userId };

        if (status !== "all") {
            whereClause.status = status;
        }

        if (search) {
            whereClause.OR = [
                { id: { contains: search, mode: "insensitive" } },
                { productName: { contains: search, mode: "insensitive" } },
            ];
        }

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where: whereClause,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.order.count({ where: whereClause }),
        ]);

        return NextResponse.json({
            data: orders,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("Error fetching merchant orders:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

