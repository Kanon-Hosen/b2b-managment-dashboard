import "dotenv/config";
import { prisma } from "./lib/db";



async function main() {
    const users = await prisma.user.findMany({
        take: 10,
        select: {
            id: true,
            email: true,
            role: true,
            status: true,
            kycStatus: true,
        },
    });
    console.log(JSON.stringify(users, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
