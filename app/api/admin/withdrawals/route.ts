export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1", 10);
        const limit = parseInt(searchParams.get("limit") || "10", 10);
        const search = searchParams.get("search") || "";
        const status = searchParams.get("status") || "all";
        
        const skip = (page - 1) * limit;

        const whereClause: any = {};
        
        if (status !== "all") {
            whereClause.status = status;
        }

        if (search) {
            whereClause.OR = [
                { id: { contains: search, mode: 'insensitive' } },
                { method: { contains: search, mode: 'insensitive' } },
                {
                    merchant: {
                        OR: [
                            { name: { contains: search, mode: 'insensitive' } },
                            { email: { contains: search, mode: 'insensitive' } }
                        ]
                    }
                }
            ];
        }

        const [withdrawals, total, statusAggregates] = await Promise.all([
            prisma.withdrawal.findMany({
                where: whereClause,
                skip,
                take: limit,
                include: {
                    merchant: {
                        select: {
                            name: true,
                            email: true,
                            walletQrUrl: true,
                        }
                    }
                },
                orderBy: { createdAt: "desc" },
            }),
            prisma.withdrawal.count({ where: whereClause }),
            prisma.withdrawal.groupBy({
                by: ['status'],
                _sum: { amount: true }
            })
        ]);

        const formattedWithdrawals = withdrawals.map(w => ({
            ...w,
            merchantName: w.merchant.name,
            merchantEmail: w.merchant.email,
            merchantWalletQrUrl: w.merchant.walletQrUrl,
        }));

        const lifetimeVolume = statusAggregates.filter(s => s.status !== 'REJECTED').reduce((acc, curr) => acc + (curr._sum.amount || 0), 0);
        const pendingVolume = statusAggregates.find(s => s.status === 'PENDING')?._sum.amount || 0;
        const completedVolume = statusAggregates.find(s => s.status === 'COMPLETED')?._sum.amount || 0;

        return NextResponse.json({
            data: formattedWithdrawals,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            },
            stats: {
                lifetimeVolume,
                pendingVolume,
                completedVolume
            }
        });
    } catch (error) {
        console.error("Fetch all withdrawals error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
