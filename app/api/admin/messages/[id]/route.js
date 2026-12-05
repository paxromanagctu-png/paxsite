import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, bad, readJson } from "@/lib/galleryAdmin";

// Admin: mark a Contact-page message read/unread, or delete it.

export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const body = await readJson(request);
  if (typeof body?.read !== "boolean") return bad("Send { read: true | false }.");
  const updated = await prisma.contactMessage.updateMany({ where: { id }, data: { read: body.read } });
  if (!updated.count) return bad("Message not found.", 404);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const msg = await prisma.contactMessage.findUnique({ where: { id } });
  if (!msg) return bad("Message not found.", 404);
  await prisma.contactMessage.delete({ where: { id } });
  await prisma.auditLog
    .create({ data: { actorId: session.user.id, action: "DELETED_MESSAGE", target: `Message from ${msg.name}` } })
    .catch((err) => console.error("[messages] audit:", err.message));
  return NextResponse.json({ ok: true });
}
