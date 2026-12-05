import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";

// GET: the admins, and invitations that haven't been accepted yet.
export async function GET() {
  const { session, error } = await requireAdmin();
  if (error) return error;

  const [admins, invites] = await Promise.all([
    prisma.user.findMany({
      where: { role: "ADMIN" },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true, status: true, createdAt: true, twoFactorEnabledAt: true },
    }),
    prisma.adminInvite.findMany({
      where: { acceptedAt: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, expiresAt: true, createdAt: true, invitedBy: { select: { name: true } } },
    }),
  ]);
  const now = new Date();
  return NextResponse.json({
    me: session.user.id,
    admins,
    invites: invites.map((i) => ({ ...i, expired: i.expiresAt <= now })),
  });
}
