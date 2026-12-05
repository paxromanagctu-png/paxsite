// Creates the first admin account if it doesn't exist yet.
// The password comes from SEED_ADMIN_PASSWORD; without it a random one is generated
// and printed once. Change it after the first sign-in (Profile → Password).
const crypto = require("node:crypto");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@paxromanagctu.com").toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin ${email} already exists; nothing changed.`);
    return;
  }
  const password = process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(12).toString("base64url");
  await prisma.user.create({
    data: { name: "System Admin", email, passwordHash: await bcrypt.hash(password, 12), role: "ADMIN", status: "APPROVED" },
  });
  console.log(`Admin created: ${email}`);
  if (!process.env.SEED_ADMIN_PASSWORD) console.log(`Temporary password (shown once): ${password}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
