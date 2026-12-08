import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { announcementInput } from "@/lib/announcementInput";
import { logActivity } from "@/lib/activity";
import { LINKS, syncLinks } from "@/lib/shortLink";

export async function GET(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await params;
  const announcement = await prisma.announcement.findUnique({
    where: { id },
    include: { author: { select: { name: true } }, messageLogs: { orderBy: { sentAt: "desc" } }, ...LINKS },
  });

  if (!announcement) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  return NextResponse.json({ announcement });
}

export async function PATCH(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await params;
  const { data, links, error } = announcementInput(await request.json().catch(() => null), { partial: true });
  if (error) return NextResponse.json({ error }, { status: 400 });

  const before = await prisma.announcement.findUnique({ where: { id }, select: { status: true } });
  if (!before) return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
  await prisma.announcement.update({ where: { id }, data });
  if (links) await syncLinks(id, links);
  const announcement = await prisma.announcement.findUnique({ where: { id }, include: LINKS });
  revalidatePath("/announcements");
  revalidatePath("/");
  const what = before.status !== announcement.status ? (announcement.status === "PUBLISHED" ? "Published" : "Unpublished") : "Edited";
  await logActivity("UPDATED_ANNOUNCEMENTS", `${what} "${announcement.title}"`, session.user.id);
  return NextResponse.json({ announcement });
}

export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await params;
  const found = await prisma.announcement.findUnique({ where: { id }, select: { title: true } });
  if (!found) return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
  await prisma.$transaction([prisma.messageLog.deleteMany({ where: { announcementId: id } }), prisma.announcement.delete({ where: { id } })]);
  await logActivity("UPDATED_ANNOUNCEMENTS", `Deleted "${found.title}"`, session.user.id);

  revalidatePath("/announcements");
  revalidatePath("/");
  return NextResponse.json({ message: "Deleted." });
}
