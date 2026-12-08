// Server-only: sending an announcement by email or SMS, now or at a set time.
// Email and SMS are separate: either can go on its own, or both together.
//   Both go to the groups chosen when sending (AUDIENCE in lib/smsUtils.js: students, exco,
//   newsletter; texts only reach students and exco), plus people outside the platform added
//   for that one send.
import { prisma } from "@/lib/prisma";
import { sendBulkEmail, siteUrl } from "@/lib/email";
import { unsubscribeUrl } from "@/lib/unsubscribe";
import { logActivity } from "@/lib/activity";
import { announcementEmail } from "@/lib/emailTemplates";
import { getPageContent } from "@/lib/content/getPageContent";
import { sendBulkSms, getSmsBalance } from "@/lib/arkesel";
import { estimateSmsSegments, groupLabel, groupsFor, smsMessage } from "@/lib/smsUtils";

export class SendError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const outcome = (ok, failed) => (failed === 0 ? "SENT" : ok === 0 ? "FAILED" : "PARTIAL");

// ---- Email ---------------------------------------------------------------------

// Who is in each group of people (AUDIENCE in lib/smsUtils.js).
const GROUP_WHERE = {
  STUDENTS: { role: "STUDENT", status: "APPROVED" },
  EXCO: { role: "ADMIN" },
};
// Scheduled rows made before groups existed (emailTo empty): by the announcement's audience.
const LEGACY_EMAIL = { PUBLIC: ["STUDENTS", "NEWSLETTER"], PUBLIC_ONLY: ["NEWSLETTER"], STUDENTS: ["STUDENTS"] };

const usersIn = (groups, extra = {}) => {
  const OR = groups.filter((g) => GROUP_WHERE[g]).map((g) => GROUP_WHERE[g]);
  return OR.length ? prisma.user.findMany({ where: { OR, ...extra }, select: { email: true, phone: true } }) : [];
};
const who = (groups, extra) => [groupLabel(groups), extra.length && `${extra.length} added`].filter(Boolean).join(" + ");

/**
 * Who gets the email: students, exco and/or newsletter subscribers, plus added addresses.
 * `groups` is null only for older scheduled rows, which follow the announcement's audience.
 */
export async function emailPlan(announcement, groups, extra = []) {
  groups = groups ?? LEGACY_EMAIL[announcement.audience] ?? [];
  const users = await usersIn(groups);
  const subscribers = groups.includes("NEWSLETTER") ? await prisma.newsletterSubscriber.findMany({ select: { id: true, email: true } }) : [];
  const recipients = [...new Set([...users.map((u) => u.email), ...subscribers.map((s) => s.email), ...extra].filter(Boolean))];
  if (recipients.length === 0) {
    throw new SendError(groups.length ? `Nobody to email in ${groupLabel(groups)}.` : "Choose who gets the email, or add email addresses.");
  }
  return { groups, users, subscribers, extra, recipients };
}

export async function sendEmails(announcement, plan, adminId) {
  const { users, subscribers, recipients, extra = [] } = plan;
  // Wording around the announcement is edited in Content Management → Announcements → Email.
  // Subscribers (who aren't members) also get their own unsubscribe link.
  const [text, emailsContent] = await Promise.all([getPageContent("announcements"), getPageContent("emails")]);
  const memberEmails = new Set(users.map((u) => u.email));
  const subscriberIds = Object.fromEntries(subscribers.filter((s) => !memberEmails.has(s.email)).map((s) => [s.email, s.id]));
  const message = (to) =>
    announcementEmail({
      title: announcement.title,
      body: announcement.body,
      text,
      siteUrl: siteUrl(),
      design: announcement.emailDesign,
      links: announcement.links,
      category: announcement.category,
      isUrgent: announcement.isUrgent,
      unsubscribe: subscriberIds[to] ? { url: unsubscribeUrl(subscriberIds[to]), label: emailsContent["emails.common.unsubscribe"] } : undefined,
    });
  const result = await sendBulkEmail(recipients, message);
  await logActivity("SENT_ANNOUNCEMENT", `Emailed "${announcement.title}" to ${result.successCount} of ${recipients.length} (${who(plan.groups, extra)})`, adminId);
  return prisma.messageLog.create({
    data: {
      announcementId: announcement.id,
      channel: "EMAIL",
      recipientCount: recipients.length,
      successCount: result.successCount,
      failedCount: result.failedCount,
      status: outcome(result.successCount, result.failedCount),
      sentById: adminId,
    },
  });
}

// ---- SMS -----------------------------------------------------------------------

/** How many each group reaches: { email: {STUDENTS, EXCO, NEWSLETTER}, sms: {STUDENTS, EXCO} (with a phone) }. */
export async function audienceCounts() {
  const [students, exco, studentsSms, excoSms, newsletter] = await Promise.all([
    prisma.user.count({ where: GROUP_WHERE.STUDENTS }),
    prisma.user.count({ where: GROUP_WHERE.EXCO }),
    prisma.user.count({ where: { ...GROUP_WHERE.STUDENTS, phone: { not: null } } }),
    prisma.user.count({ where: { ...GROUP_WHERE.EXCO, phone: { not: null } } }),
    prisma.newsletterSubscriber.count(),
  ]);
  return { email: { STUDENTS: students, EXCO: exco, NEWSLETTER: newsletter }, sms: { STUDENTS: studentsSms, EXCO: excoSms } };
}

/** Who gets the text and what it costs, checked before anything is sent. */
export async function smsPlan(announcement, groups, { checkCredits = true, extra = [] } = {}) {
  groups = (groups || []).filter((g) => GROUP_WHERE[g]);
  const people = await usersIn(groups, { phone: { not: null } });
  // Compare by the digits, so 024… and +23324… are the same person.
  const key = (p) => String(p).replace(/\D/g, "").replace(/^0/, "233");
  const seen = new Set();
  const recipients = [...people.map((p) => p.phone), ...extra].filter((p) => p && !seen.has(key(p)) && seen.add(key(p)));
  if (recipients.length === 0) {
    throw new SendError(groups.length ? `Nobody in ${groupLabel(groups)} has a phone number on file.` : "Choose students or exco for the SMS, or add phone numbers.");
  }

  const message = smsMessage(announcement);
  const needed = recipients.length * estimateSmsSegments(message);
  if (checkCredits) {
    // Don't start a send the account can't pay for: the texts would reach only some people.
    const { balance } = await getSmsBalance().catch(() => ({ balance: null }));
    if (balance !== null && balance < needed) {
      throw new SendError(
        `Not enough SMS credits: this text needs about ${needed} (${recipients.length} people) and the account has ${balance}. Top up the Arkesel account or shorten the message. Nothing was sent.`,
        402,
      );
    }
  }
  return { groups, extra, recipients, message, needed };
}

export async function sendTexts(announcement, plan, adminId) {
  const result = await sendBulkSms(plan.recipients, plan.message);
  const log = await prisma.messageLog.create({
    data: {
      announcementId: announcement.id,
      channel: "SMS",
      recipientCount: plan.recipients.length,
      successCount: result.successCount,
      failedCount: result.failedNumbers.length,
      status: outcome(result.successCount, result.failedNumbers.length),
      sentById: adminId,
    },
  });
  await logActivity(
    "SENT_ANNOUNCEMENT",
    `Texted "${announcement.title}" to ${log.successCount} of ${log.recipientCount} (${who(plan.groups, plan.extra || [])})`,
    adminId,
  );
  return { ...log, arkeselError: result.error || null };
}

// ---- Scheduled sends ------------------------------------------------------------

/**
 * Sends every scheduled email/SMS that is due. Each one is claimed first (PENDING -> SENDING
 * in one update), so two runs at the same moment can never send it twice.
 */
export async function runDueSends(now = new Date()) {
  const due = await prisma.scheduledSend.findMany({
    where: { status: "PENDING", sendAt: { lte: now } },
    orderBy: { sendAt: "asc" },
    take: 20,
    include: { announcement: { include: { links: { orderBy: { position: "asc" } } } } },
  });
  const done = [];
  for (const job of due) {
    const { count } = await prisma.scheduledSend.updateMany({ where: { id: job.id, status: "PENDING" }, data: { status: "SENDING" } });
    if (!count) continue; // another run took it
    let status = "SENT";
    let result;
    try {
      if (job.channel === "EMAIL") {
        const log = await sendEmails(job.announcement, await emailPlan(job.announcement, job.emailTo == null ? null : groupsFor(job.emailTo, "email"), job.extra || []), job.createdById);
        result = `Emailed ${log.successCount} of ${log.recipientCount}.`;
        if (log.status === "FAILED") status = "FAILED";
      } else {
        const log = await sendTexts(job.announcement, await smsPlan(job.announcement, groupsFor(job.smsTo, "sms"), { extra: job.extra || [] }), job.createdById);
        result = `Texted ${log.successCount} of ${log.recipientCount}.${log.arkeselError ? ` ${log.arkeselError}` : ""}`;
        if (log.status === "FAILED") status = "FAILED";
      }
    } catch (err) {
      status = "FAILED";
      result = err instanceof SendError ? err.message : "Sending failed. Try sending it again.";
      if (!(err instanceof SendError)) console.error("[scheduled send]", job.id, err);
    }
    await prisma.scheduledSend.update({ where: { id: job.id }, data: { status, result: result.slice(0, 500), sentAt: new Date() } });
    if (status === "FAILED") await logActivity("SCHEDULED_SEND_FAILED", `Scheduled ${job.channel === "EMAIL" ? "email" : "SMS"} of "${job.announcement.title}" failed: ${result}`);
    done.push({ id: job.id, channel: job.channel, status, result });
  }
  return done;
}
