import { PrismaClient, UserRole } from "@prisma/client";
import * as argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // 1. Initialize Global Settings
  const settings = await prisma.settings.upsert({
    where: { id: "global" },
    update: {},
    create: {
      id: "global",
      platformName: "Merchant Platform",
      minWithdrawalAmount: 50.0,
      usdtToBdtRate: 115.0,
      isBkashEnabled: true,
      isNagadEnabled: true,
      isUsdtEnabled: true,
    },
  });
  console.log("✅ Global settings initialized");

  // 2. Create Initial Admin
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123456";

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await argon2.hash(adminPassword, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1,
    });

    await prisma.user.create({
      data: {
        name: "Platform Administrator",
        email: adminEmail,
        passwordHash: hashedPassword,
        role: "ADMIN" as UserRole,
        status: "ACTIVE",
      },
    });
    console.log(`✅ Admin user created: ${adminEmail}`);
  } else {
    console.log("ℹ️ Admin user already exists, skipping creation");
  }

  console.log("🏁 Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
