import { prisma } from "../lib/db";

async function main() {
  const methods = await prisma.withdrawalMethod.findMany({
    include: {
      user: {
        select: {
          email: true,
          name: true,
        },
      },
    },
  });
  console.log(JSON.stringify(methods, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    // Note: lib/db uses a global Prisma instance, but here we can disconnect
    // if we want to ensure the process exits cleanly.
    await prisma.$disconnect();
  });
