import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { getPageContent } from "@/lib/content/getPageContent";
import { logActivity } from "@/lib/activity";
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
      messageLogs: { orderBy: { sentAt: "desc" } },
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

  const { data, error } = announcementInput(await request.json().catch(() => null));
  if (error) return NextResponse.json({ error }, { status: 400 });

  const announcement = await prisma.announcement.create({ data: { ...data, createdBy: session.user.id } });

  revalidatePath("/announcements");
  revalidatePath("/");
  await logActivity("UPDATED_ANNOUNCEMENTS", `Created "${announcement.title}" (${announcement.status === "PUBLISHED" ? "published" : "draft"})`, session.user.id);
  return NextResponse.json({ announcement });
}
