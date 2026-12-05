import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";
import { logActivity } from "@/lib/activity";

// DELETE: cancel an invitation that hasn't been accepted, so its link stops working.
export async function DELETE(request, { params }) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const invite = await prisma.adminInvite.findFirst({ where: { id, acceptedAt: null } });
  if (!invite) return NextResponse.json({ error: "That invitation no longer exists." }, { status: 404 });
  await prisma.adminInvite.delete({ where: { id } });
  await logActivity("ADMIN_INVITE_CANCELLED", `Cancelled the admin invitation for ${invite.name} (${invite.email})`, session.user.id);
  return NextResponse.json({ ok: true });
}
