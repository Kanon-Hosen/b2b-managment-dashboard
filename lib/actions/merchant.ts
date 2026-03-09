"use server"

import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createMerchantAction(formData: FormData) {
    try {
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        if (!name || !email || !password) {
            return { error: "Missing required fields" };
        }

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return { error: "Email already registered" };
        }

        const passwordHash = await hashPassword(password);

        await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
                role: "MERCHANT",
                isManual: true,
                status: "ACTIVE",
            },
        });

        revalidatePath("/admin/merchants");
        return { success: true };
    } catch (error) {
        console.error("Failed to create merchant:", error);
        return { error: "Internal server error" };
    }
}

import { unstable_noStore as noStore } from "next/cache";

export async function getMerchantsAction() {
    noStore();
    try {
        const merchants = await prisma.user.findMany({
            where: {
                role: "MERCHANT",
            },
            include: {
                orders: {
                    where: { status: "COMPLETED" },
                    select: { totalAmount: true, expectedProfit: true }
                },
                withdrawals: {
                    where: { status: { not: "REJECTED" } },
                    select: { amount: true }
                }
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        return {
            merchants: merchants.map((m) => {
                const totalInvestment = m.orders.reduce((sum, o) => sum + o.totalAmount, 0);
                const totalProfit = m.orders.reduce((sum, o) => sum + o.expectedProfit, 0);
                const totalWithdrawals = m.withdrawals.reduce((sum, w) => sum + w.amount, 0);

                const { orders, withdrawals, ...userProps } = m;
                return {
                    ...userProps,
                    status: userProps.status,
                    totalOrders: orders.length,
                    totalVolume: totalInvestment,
                    totalProfit: totalProfit,
                    balance: totalInvestment + totalProfit - totalWithdrawals,
                };
            }),
        };
    } catch (error) {
        console.error("Failed to fetch merchants:", error);
        return { error: "Failed to fetch merchants" };
    }
}

export async function deleteMerchantAction(id: string) {
    try {
        await prisma.user.delete({
            where: { id },
        });
        revalidatePath("/admin/merchants");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete merchant:", error);
        return { error: "Failed to delete merchant" };
    }
}

// Force re-bundle for isManual schema update
