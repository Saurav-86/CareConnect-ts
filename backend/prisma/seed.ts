import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: {
      name: process.env.ADMIN_NAME ?? "CareConnect Admin",
      role: "ADMIN",
      status: "ACTIVE",
      passwordHash,
      authProvider: "LOCAL",
    },
    create: {
      name: process.env.ADMIN_NAME ?? "CareConnect Admin",
      email,
      passwordHash,
      role: "ADMIN",
      status: "ACTIVE",
      authProvider: "LOCAL",
    },
  });
  console.log(`Seeded admin: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
