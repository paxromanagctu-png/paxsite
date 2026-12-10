import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";
import { logActivity } from "@/lib/activity";
import { sendSystemEmail } from "@/lib/email";

// DELETE: turn off another admin's two-step sign-in (they lost their phone and their
// recovery codes). They're signed out and can turn it on again after signing in.
export async function DELETE(request, { params }) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  if (id === session.user.id) return NextResponse.json({ error: "To turn off your own, use Two-step sign-in on this page." }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true, twoFactorEnabledAt: true } });
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "That person isn't an admin." }, { status: 404 });
  if (!user.twoFactorEnabledAt) return NextResponse.json({ error: "Their two-step sign-in is already off." }, { status: 400 });

  await prisma.user.update({
    where: { id },
    data: { twoFactorSecret: null, twoFactorPending: null, twoFactorEnabledAt: null, twoFactorLastStep: null, twoFactorRecovery: [], passkeys: { deleteMany: {} }, passwordChangedAt: new Date() },
  });
  await Promise.all([
    logActivity("TWO_FACTOR_RESET", `Turned off two-step sign-in for ${user.name} (${user.email})`, session.user.id),
    sendSystemEmail("twoFactorChanged", user.email, {
      name: user.name,
      change: `turned off by ${session.user.name}`,
      date: new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Accra" }),
    }),
  ]);
  return NextResponse.json({ ok: true });
}
