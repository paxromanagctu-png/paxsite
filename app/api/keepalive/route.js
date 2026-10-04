// app/api/keepalive/route.js
import { prisma } from "@/lib/prisma";

export async function GET(req) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  await prisma.$queryRaw`SELECT 1`;
  return Response.json({ ok: true });
}