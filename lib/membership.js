// Server-only: the daily membership check (run by /api/cron/membership).
//  1. Students whose membership end date has passed: login closed (status ALUMNI)
//     and a goodbye email + SMS sent.
//  2. Students whose end is near: a dues reminder (email + SMS) at each reminder
//     point set on the Dues page, only if they still owe dues.
// Wording comes from Content Management → Member Messages.
import { prisma } from "@/lib/prisma";
import { getSettings, getRates, duesPaidBy, computeLedger } from "@/lib/dues";
import { getPageContent } from "@/lib/content/getPageContent";
import { memberMessage } from "@/lib/emailTemplates";
import { sendEmail } from "@/lib/email";
import { sendBulkSms } from "@/lib/arkesel";
import { logActivity } from "@/lib/activity";
import { pruneRateLimits } from "@/lib/rateLimit";

const DAY = 24 * 60 * 60 * 1000;
const fmt = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const money = (n) => (Math.round(n * 100) / 100).toLocaleString("en-GH", { maximumFractionDigits: 2 });

async function deliver(student, message) {
  const sent = { email: false, sms: false };
  try {
    await sendEmail(student.email, message.email);
    sent.email = true;
  } catch (err) {
    console.error(`[membership] email to ${student.email} failed:`, err.message);
  }
  if (student.phone && message.sms) {
    const r = await sendBulkSms([student.phone], message.sms).catch((err) => ({ error: err.message }));
    sent.sms = !r?.error && r?.successCount > 0;
    if (!sent.sms) console.error(`[membership] SMS to ${student.phone} failed:`, r?.error);
  }
  return sent;
}

// dryRun: report who would be closed or reminded, without changing or sending anything.
export async function runMembershipCheck({ now = new Date(), dryRun = false } = {}) {
  const siteUrl = process.env.NEXTAUTH_URL || "";
  const [settings, content] = await Promise.all([getSettings(), getPageContent("member-messages")]);
  const furthest = Math.max(...settings.reminderDays);

  const students = await prisma.user.findMany({
    where: { role: "STUDENT", status: "APPROVED", membershipEndsAt: { not: null, lte: new Date(now.getTime() + furthest * DAY) } },
    select: { id: true, name: true, email: true, phone: true, membershipEndsAt: true, membershipEndedAt: true, duesFrom: true, reminderStage: true },
  });
  // Rates and payments for everyone in two queries, not three per student.
  const [rates, paidBy] = await Promise.all([getRates(), duesPaidBy(students.map((s) => s.id))]);

  const summary = { dryRun, closed: [], reminded: [], checked: students.length };
  for (const s of students) {
    const firstName = s.name.split(" ")[0];
    const vars = { name: firstName, date: fmt(s.membershipEndsAt), link: `${siteUrl.replace(/\/$/, "")}/portal/student/payments` };

    if (s.membershipEndsAt <= now) {
      if (dryRun) {
        summary.closed.push({ name: s.name, endsAt: s.membershipEndsAt });
        continue;
      }
      // Close first so a mail failure can never leave the login open.
      await prisma.user.update({ where: { id: s.id }, data: { status: "ALUMNI", membershipEndedAt: now } });
      const sent = await deliver(s, memberMessage("goodbye", content, vars, siteUrl));
      summary.closed.push({ name: s.name, ...sent });
      await logActivity("MEMBERSHIP_CLOSED", `${s.name}'s membership ended; login closed (goodbye email ${sent.email ? "sent" : "failed"}${s.phone ? `, SMS ${sent.sms ? "sent" : "failed"}` : ""})`, s.id);
      continue;
    }

    // Reminder points passed so far (e.g. 60 and 14 days before → stage 1, then 2).
    const daysLeft = (s.membershipEndsAt - now) / DAY;
    const stage = settings.reminderDays.filter((d) => daysLeft <= d).length;
    if (stage <= s.reminderStage) continue;

    const owed = Math.max(0, computeLedger(s, rates, paidBy[s.id] || 0, now).balance);
    if (dryRun) {
      if (owed > 0) summary.reminded.push({ name: s.name, owed, daysLeft: Math.ceil(daysLeft) });
      continue;
    }
    if (owed > 0) {
      const sent = await deliver(s, memberMessage("reminder", content, { ...vars, amount: money(owed) }, siteUrl));
      summary.reminded.push({ name: s.name, owed, ...sent });
      await logActivity("DUES_REMINDER_SENT", `Reminded ${s.name} of GHS ${money(owed)} unpaid dues, ${Math.ceil(daysLeft)} days before their login closes`, s.id);
    }
    await prisma.user.update({ where: { id: s.id }, data: { reminderStage: stage } });
  }
  if (!dryRun) await pruneRateLimits().catch(() => {});
  return summary;
}
