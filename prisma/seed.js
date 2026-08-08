const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("paxromanagctu@2026", 12);

  await prisma.user.upsert({
    where: {
      email: "admin@paxromanagctu.com",
    },
    update: {},
    create: {
      name: "System Admin",
      email: "admin@paxromanagctu.com",
      passwordHash,
      role: "ADMIN",
      status: "APPROVED",
    },
  });

  console.log("Admin created");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());