import { prisma } from "@/lib/prisma";
import { cronAuthorized } from "@/lib/cron";

// Pings the database. The daily job does this too; kept for external uptime monitors.
export async function GET(request) {
  if (!cronAuthorized(request)) return new Response("Unauthorized", { status: 401 });
  await prisma.$queryRaw`SELECT 1`;
  return Response.json({ ok: true });
}
