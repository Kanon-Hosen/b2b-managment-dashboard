export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch name + email from DB using userId in the JWT
        const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { name: true, email: true },
        });

        return NextResponse.json({
            user: {
                ...session,
                name: user?.name ?? null,
                email: user?.email ?? null,
            },
        });
    } catch (error) {
        console.error("Session fetch error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
