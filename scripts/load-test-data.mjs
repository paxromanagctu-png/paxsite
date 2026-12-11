// Test accounts and data for scripts/load-test.mjs. LOCAL DATABASE ONLY.
//   DATABASE_URL=<local> LOADTEST_PASSWORD=<anything> node scripts/load-test-data.mjs create
//   DATABASE_URL=<local> node scripts/load-test-data.mjs clean
// create: 50 approved students (student1..50@loadtest.test), 3 admins (admin1..3@loadtest.test),
//         80 published announcements and 400 payments, so pages have realistic work to do.
// clean:  removes everything the tests made (accounts, data, form submissions, rate-limit counters).
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const mode = process.argv[2];
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL || "")) {
  console.error("Refusing: DATABASE_URL is not a local database.");
  process.exit(1);
}
const prisma = new PrismaClient();
const DOMAIN = "@loadtest.test";

async function clean() {
  const users = await prisma.user.findMany({ where: { email: { endsWith: DOMAIN } }, select: { id: true } });
  const ids = users.map((u) => u.id);
  const a = await prisma.announcement.deleteMany({ where: { OR: [{ title: { startsWith: "[LT] " } }, { createdBy: { in: ids } }] } });
  const p = await prisma.payment.deleteMany({ where: { OR: [{ paystackReference: { startsWith: "LT-" } }, { userId: { in: ids } }] } });
  await prisma.auditLog.deleteMany({ where: { actorId: { in: ids } } });
  await prisma.auditLog.deleteMany({ where: { description: { contains: DOMAIN } } }).catch(() => {});
  const u = await prisma.user.deleteMany({ where: { id: { in: ids } } });
  // Form submissions (contact messages, newsletter sign-ups, history stories…) from test addresses.
  const cols = await prisma.$queryRaw`SELECT table_name, column_name FROM information_schema.columns
    WHERE table_schema = 'public' AND column_name IN ('email', 'senderEmail') AND table_name <> 'users'`;
  for (const { table_name, column_name } of cols) {
    const n = await prisma.$executeRawUnsafe(`DELETE FROM "${table_name}" WHERE "${column_name}" LIKE $1`, `%${DOMAIN}`);
    if (n) console.log(`removed ${n} from ${table_name}`);
  }
  await prisma.rateLimit.deleteMany({});
  console.log(`removed ${u.count} accounts, ${a.count} announcements, ${p.count} payments; rate limits reset`);
}

async function create() {
  const password = process.env.LOADTEST_PASSWORD;
  if (!password) throw new Error("Set LOADTEST_PASSWORD.");
  const hash = await bcrypt.hash(password, 10);
  const now = new Date();
  const ends = new Date(now.getTime() + 365 * 864e5);
  const people = [];
  for (let i = 1; i <= 50; i++) people.push({ name: `Load Student ${i}`, email: `student${i}${DOMAIN}`, passwordHash: hash, role: "STUDENT", status: "APPROVED", emailVerified: true, studentId: `LT${String(i).padStart(5, "0")}`, enrolledAt: now, membershipEndsAt: ends, duesFrom: now });
  for (let i = 1; i <= 3; i++) people.push({ name: `Load Admin ${i}`, email: `admin${i}${DOMAIN}`, passwordHash: hash, role: "ADMIN", status: "APPROVED", emailVerified: true });
  await prisma.user.createMany({ data: people, skipDuplicates: true });

  const admin = await prisma.user.findUnique({ where: { email: `admin1${DOMAIN}` } });
  const students = await prisma.user.findMany({ where: { email: { startsWith: "student", endsWith: DOMAIN } } });
  const cats = ["EVENT", "RETREAT", "MEETING", "GENERAL"];
  const auds = ["PUBLIC", "PUBLIC", "STUDENTS", "PUBLIC_ONLY"];
  const body = "Join us this week for fellowship and prayer on campus. ".repeat(12);
  await prisma.announcement.createMany({ data: Array.from({ length: 80 }, (_, i) => ({ title: `[LT] Announcement ${i + 1}`, body, audience: auds[i % 4], category: cats[i % 4], status: "PUBLISHED", createdBy: admin.id, createdAt: new Date(now - i * 72e6) })) });
  const payments = [];
  students.forEach((s, si) => {
    for (let k = 0; k < 8; k++) payments.push({ userId: s.id, amount: 10, paystackReference: `LT-${si}-${k}`, paymentType: k === 7 ? "DONATION" : "DUES", status: k === 6 ? "FAILED" : "SUCCESS", createdAt: new Date(now - k * 216e7) });
  });
  await prisma.payment.createMany({ data: payments, skipDuplicates: true });
  await prisma.rateLimit.deleteMany({});
  console.log(`created ${people.length} accounts, 80 announcements, ${payments.length} payments`);
}

try {
  if (mode === "clean") await clean();
  else if (mode === "create") await create();
  else console.log("Usage: node scripts/load-test-data.mjs create|clean");
} finally {
  await prisma.$disconnect();
}
