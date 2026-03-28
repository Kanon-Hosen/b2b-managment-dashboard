const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.settings.update({
  where: { id: "global" },
  data: { adminQrCodeUrl: null }
}).then(console.log).catch(console.error).finally(() => prisma.$disconnect());
