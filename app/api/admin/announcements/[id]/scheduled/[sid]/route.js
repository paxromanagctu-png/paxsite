import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

// Cancel a scheduled email or SMS that hasn't gone out yet.
export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const { id, sid } = await params;
  const { count } = await prisma.scheduledSend.updateMany({
    where: { id: sid, announcementId: id, status: "PENDING" },
    data: { status: "CANCELLED", result: `Cancelled by ${session.user.name}` },
  });
  if (!count) return NextResponse.json({ error: "It has already gone out, or was cancelled. Please reload." }, { status: 409 });
  const job = await prisma.scheduledSend.findUnique({ where: { id: sid }, include: { announcement: { select: { title: true } } } });
  await logActivity("CANCELLED_SCHEDULE", `Cancelled the scheduled ${job.channel === "EMAIL" ? "email" : "SMS"} of "${job.announcement.title}"`, session.user.id);
  return NextResponse.json({ ok: true });
}
