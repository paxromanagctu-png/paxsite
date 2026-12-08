import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";
import { groupLabel, groupsFor, MAX_EXTRA, parseExtras } from "@/lib/smsUtils";
import { LINKS } from "@/lib/shortLink";
import { emailPlan, smsPlan, sendEmails, sendTexts, SendError } from "@/lib/announcementSend";

const MAX_AHEAD_DAYS = 90;
const when = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Accra" });

// Send an announcement: { email, sms (true|false), to: ["STUDENTS","EXCO","NEWSLETTER"] (any mix;
//   texts go to students and exco only), extraEmails, extraPhones (people outside the platform,
//   for this send only), sendAt?: ISO time }.
// Email and SMS are separate: either one, or both. Without sendAt (or with a time in the next
// minute) it goes now; otherwise it is scheduled and sent by /api/cron/send-scheduled.
// Sending now checks everything first (recipients, SMS credits), so it never stops halfway.
export async function POST(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await params;
  const body = (await request.json().catch(() => null)) || {};
  const email = body.email === true;
  const sms = body.sms === true;
  if (!email && !sms) return NextResponse.json({ error: "Choose email, SMS or both." }, { status: 400 });
  const emailGroups = groupsFor(body.to, "email");
  const smsGroups = groupsFor(body.to, "sms");

  // People outside the platform. Anything we can't read is refused, so nobody is silently left out.
  const extraEmails = email ? parseExtras(Array.isArray(body.extraEmails) ? body.extraEmails : [], "email") : { valid: [], invalid: [] };
  const extraPhones = sms ? parseExtras(Array.isArray(body.extraPhones) ? body.extraPhones : [], "phone") : { valid: [], invalid: [] };
  const bad = [...extraEmails.invalid, ...extraPhones.invalid];
  if (bad.length) return NextResponse.json({ error: `Check these: ${bad.slice(0, 5).join(", ")}${bad.length > 5 ? "…" : ""}. Phone numbers must be Ghana numbers (024… or +233…).` }, { status: 400 });
  if (extraEmails.valid.length > MAX_EXTRA || extraPhones.valid.length > MAX_EXTRA) {
    return NextResponse.json({ error: `Add at most ${MAX_EXTRA} extra email addresses and ${MAX_EXTRA} phone numbers per send.` }, { status: 400 });
  }

  let sendAt = null;
  if (body.sendAt) {
    sendAt = new Date(body.sendAt);
    if (Number.isNaN(sendAt.getTime())) return NextResponse.json({ error: "Choose a valid date and time." }, { status: 400 });
    if (sendAt.getTime() < Date.now() + 60 * 1000) sendAt = null; // now, or a moment from now: just send
    else if (sendAt.getTime() > Date.now() + MAX_AHEAD_DAYS * 86400000) {
      return NextResponse.json({ error: `Choose a time within the next ${MAX_AHEAD_DAYS} days.` }, { status: 400 });
    }
  }

  const announcement = await prisma.announcement.findUnique({ where: { id }, include: LINKS });
  if (!announcement) return NextResponse.json({ error: "Announcement not found." }, { status: 404 });

  try {
    // Check both before doing either (for a schedule, the credits are checked again when it goes out).
    const emailTo = email ? await emailPlan(announcement, emailGroups, extraEmails.valid) : null;
    const smsTo = sms ? await smsPlan(announcement, smsGroups, { checkCredits: !sendAt, extra: extraPhones.valid }) : null;

    if (sendAt) {
      const rows = [
        email && { channel: "EMAIL", emailTo: emailGroups.join(","), extra: extraEmails.valid },
        sms && { channel: "SMS", smsTo: smsGroups.join(","), extra: extraPhones.valid },
      ].filter(Boolean);
      const scheduled = await prisma.$transaction(
        rows.map((r) => prisma.scheduledSend.create({ data: { ...r, announcementId: id, sendAt, createdById: session.user.id } })),
      );
      const who = (groups, n) => [groupLabel(groups), n && `${n} added`].filter(Boolean).join(" + ");
      const what = [
        email && `email to ${who(emailGroups, extraEmails.valid.length)}`,
        sms && `SMS to ${who(smsGroups, extraPhones.valid.length)}`,
      ]
        .filter(Boolean)
        .join(" and ");
      await logActivity("SCHEDULED_ANNOUNCEMENT", `Scheduled "${announcement.title}" (${what}) for ${when(sendAt)}`, session.user.id);
      return NextResponse.json({ scheduled });
    }

    const log = emailTo ? await sendEmails(announcement, emailTo, session.user.id) : null;
    const smsLog = smsTo ? await sendTexts(announcement, smsTo, session.user.id) : null;
    return NextResponse.json({ log, smsLog, arkeselError: smsLog?.arkeselError || null });
  } catch (err) {
    if (err instanceof SendError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("Announcement send failed:", err);
    return NextResponse.json({ error: "Send failed." }, { status: 500 });
  }
}
