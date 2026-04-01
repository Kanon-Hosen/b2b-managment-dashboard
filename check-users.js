require("dotenv/config");
const { prisma } = require("./lib/db");


async function main() {
    try {
        const users = await prisma.user.findMany({
            take: 20,
            select: {
                id: true,
                email: true,
                role: true,
                status: true,
                kycStatus: true,
            },
        });
        console.log(JSON.stringify(users, null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
