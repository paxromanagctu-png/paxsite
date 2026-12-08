import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { getPageContent } from "@/lib/content/getPageContent";
import { logActivity } from "@/lib/activity";
import { LINKS, syncLinks } from "@/lib/shortLink";
import { announcementInput } from "@/lib/announcementInput";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const announcements = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { name: true } },
      ...LINKS,
      messageLogs: { orderBy: { sentAt: "desc" } },
      // What's still to go out, and scheduled sends that failed or went out in the last week.
      scheduled: {
        where: { OR: [{ status: { in: ["PENDING", "SENDING"] } }, { status: { in: ["FAILED", "SENT"] }, sentAt: { gte: new Date(Date.now() - 7 * 86400000) } }] },
        orderBy: { sendAt: "asc" },
      },
    },
  });

  // Wording around announcement emails, for the compose screen's email preview.
  const [emailText, subscriberCount] = await Promise.all([getPageContent("announcements"), prisma.newsletterSubscriber.count()]);
  return NextResponse.json({ announcements, emailText, subscriberCount });
}

export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { data, links, error } = announcementInput(await request.json().catch(() => null));
  if (error) return NextResponse.json({ error }, { status: 400 });

  const created = await prisma.announcement.create({ data: { ...data, createdBy: session.user.id } });
  if (links?.length) await syncLinks(created.id, links);
  const announcement = await prisma.announcement.findUnique({ where: { id: created.id }, include: LINKS });

  revalidatePath("/announcements");
  revalidatePath("/");
  await logActivity("UPDATED_ANNOUNCEMENTS", `Created "${announcement.title}" (${announcement.status === "PUBLISHED" ? "published" : "draft"})`, session.user.id);
  return NextResponse.json({ announcement });
}
