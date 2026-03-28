import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()
async function main() {
  const adminQrCodeUrl = "https://res.cloudinary.com/drrjpyskl/image/upload/v1774717889/merchant_platform/settings/vkymgfefatzojv8s5h5t.png"
  await prisma.settings.upsert({
    where: { id: "global" },
    update: { adminQrCodeUrl },
    create: { id: "global", adminQrCodeUrl }
  })
  console.log("Updated dummy QR Code successfully!")
}
main().finally(() => prisma.$disconnect())
