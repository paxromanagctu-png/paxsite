import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";
import { logActivity } from "@/lib/activity";

// DELETE: remove someone's admin access. Their account stays (as a member account,
// so their past actions in the activity log keep their name), and they are signed out.
export async function DELETE(request, { params }) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  if (id === session.user.id) return NextResponse.json({ error: "You can't remove your own admin access. Ask another admin." }, { status: 400 });

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true } });
    if (!user || user.role !== "ADMIN") return { status: 404, error: "That person isn't an admin." };
    const admins = await tx.user.count({ where: { role: "ADMIN", status: "APPROVED" } });
    if (admins <= 1) return { status: 400, error: "There must always be at least one admin." };
    await tx.user.update({ where: { id }, data: { role: "STUDENT", passwordChangedAt: new Date() } });
    return { user };
  });
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });

  await logActivity("ADMIN_REMOVED", `Removed admin access for ${result.user.name} (${result.user.email})`, session.user.id);
  return NextResponse.json({ ok: true });
}
