export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
    try {
        const session = await getSession();
        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const email = searchParams.get("email");

        if (email) {
            const user = await prisma.user.findUnique({
                where: { email },
                select: { id: true, name: true, email: true, role: true, status: true }
            });
            return NextResponse.json(user ? [user] : []);
        }

        const admins = await prisma.user.findMany({
            where: { role: "ADMIN" },
            select: { id: true, name: true, email: true, role: true, status: true, createdAt: true }
        });

        return NextResponse.json(admins);
    } catch (error) {
        console.error("Staff API Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const session = await getSession();
        if (!session || session.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { userId, role } = body;

        if (!userId || !role) {
            return NextResponse.json({ error: "Missing fields" }, { status: 400 });
        }

        if (userId === session.userId && role !== "ADMIN") {
            const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
            if (adminCount <= 1) {
                return NextResponse.json({ error: "Cannot demote the only administrator." }, { status: 400 });
            }
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { 
                role,
                status: role === "ADMIN" ? "ACTIVE" : undefined // Auto-activate if promoted to admin
            },
            select: { id: true, role: true, status: true }
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error("Staff Update Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
