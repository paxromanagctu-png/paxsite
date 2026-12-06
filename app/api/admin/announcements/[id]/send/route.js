import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { sendBulkEmail, siteUrl } from "@/lib/email";
import { unsubscribeUrl } from "@/lib/unsubscribe";
import { logActivity } from "@/lib/activity";
import { announcementEmail } from "@/lib/emailTemplates";
import { getPageContent } from "@/lib/content/getPageContent";
import { sendBulkSms } from "@/lib/arkesel";

export async function POST(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await params;
  const { channel } = await request.json(); // "EMAIL" | "SMS"

  if (!["EMAIL", "SMS"].includes(channel)) {
    return NextResponse.json({ error: "Invalid channel." }, { status: 400 });
  }

  const announcement = await prisma.announcement.findUnique({ where: { id } });
  if (!announcement) {
    return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
  }

  try {
    if (channel === "EMAIL") {
      const students =
        announcement.audience !== "PUBLIC_ONLY"
          ? await prisma.user.findMany({
              where: { status: "APPROVED", role: "STUDENT" },
              select: { email: true },
            })
          : [];

      const subscribers =
        announcement.audience !== "STUDENTS"
          ? await prisma.newsletterSubscriber.findMany({ select: { id: true, email: true } })
          : [];

      const recipients = [
        ...new Set([...students.map((s) => s.email), ...subscribers.map((s) => s.email)]),
      ];

      if (recipients.length === 0) {
        return NextResponse.json({ error: "No recipients found for this audience." }, { status: 400 });
      }

      // Wording around the announcement is edited in Content Management → Announcements → Email.
      // Subscribers (who aren't members) also get their own unsubscribe link.
      const text = await getPageContent("announcements");
      const emailsContent = await getPageContent("emails");
      const studentEmails = new Set(students.map((s) => s.email));
      const subscriberIds = Object.fromEntries(subscribers.filter((s) => !studentEmails.has(s.email)).map((s) => [s.email, s.id]));
      const message = (to) =>
        announcementEmail({
          title: announcement.title,
          body: announcement.body,
          text,
          siteUrl: siteUrl(),
          design: announcement.emailDesign,
          category: announcement.category,
          isUrgent: announcement.isUrgent,
          unsubscribe: subscriberIds[to] ? { url: unsubscribeUrl(subscriberIds[to]), label: emailsContent["emails.common.unsubscribe"] } : undefined,
        });
      const result = await sendBulkEmail(recipients, message);
      await logActivity("SENT_ANNOUNCEMENT", `Emailed "${announcement.title}" to ${result.successCount} of ${recipients.length}`, session.user.id);

      const log = await prisma.messageLog.create({
        data: {
          announcementId: id,
          channel: "EMAIL",
          recipientCount: recipients.length,
          successCount: result.successCount,
          failedCount: result.failedCount,
          status: result.failedCount === 0 ? "SENT" : result.successCount === 0 ? "FAILED" : "PARTIAL",
          sentById: session.user.id,
        },
      });

      return NextResponse.json({ log });
    }

    if (channel === "SMS") {
      if (announcement.audience === "PUBLIC_ONLY") {
        return NextResponse.json(
          { error: "SMS goes to students only. Change the audience to include students, or send this one by email." },
          { status: 400 }
        );
      }
      const students = await prisma.user.findMany({
        where: { status: "APPROVED", role: "STUDENT", phone: { not: null } },
        select: { phone: true },
      });

      const recipients = students.map((s) => s.phone).filter(Boolean);

      if (recipients.length === 0) {
        return NextResponse.json({ error: "No students with a phone number on file." }, { status: 400 });
      }

      const message = announcement.smsBody || announcement.body;
      const result = await sendBulkSms(recipients, message);

      const log = await prisma.messageLog.create({
        data: {
          announcementId: id,
          channel: "SMS",
          recipientCount: recipients.length,
          successCount: result.successCount,
          failedCount: result.failedNumbers.length,
          status:
            result.failedNumbers.length === 0
              ? "SENT"
              : result.successCount === 0
              ? "FAILED"
              : "PARTIAL",
          sentById: session.user.id,
        },
      });

      await logActivity("SENT_ANNOUNCEMENT", `Texted "${announcement.title}" to ${log.successCount} of ${log.recipientCount}`, session.user.id);
      return NextResponse.json({ log, arkeselError: result.error || null });
    }
  } catch (err) {
    console.error("Announcement send failed:", err);
    return NextResponse.json({ error: "Send failed." }, { status: 500 });
  }
}
