import nodemailer from "nodemailer";
import { BRAND, emailShell, escapeHtml, systemEmail } from "./emailTemplates";
import { getPageContent } from "@/lib/content/getPageContent";

// Env vars can pick up invisible trailing newlines/spaces depending on how
// your host's dashboard stores them (common with copy/paste). A 535 5.7.8
// error means the SMTP server compared bytes and rejected them, so we strip
// whitespace defensively rather than trusting the raw env value.
const MAIL_HOST = process.env.MAIL_HOST?.trim();
const MAIL_PORT = Number(process.env.MAIL_PORT?.trim());
const MAIL_ENCRYPTION = process.env.MAIL_ENCRYPTION?.trim().toLowerCase();
const MAIL_USERNAME = process.env.MAIL_USERNAME?.trim();
// App Passwords are sometimes pasted with the spaces Google displays them
// with (e.g. "abcd efgh ijkl mnop") — strip all whitespace, not just ends.
const MAIL_PASSWORD = process.env.MAIL_PASSWORD?.replace(/\s+/g, "");

const transporter = nodemailer.createTransport({
  host: MAIL_HOST,
  port: MAIL_PORT,
  secure: MAIL_ENCRYPTION === "ssl", // true for port 465
  auth: {
    user: MAIL_USERNAME,
    pass: MAIL_PASSWORD,
  },
});

// In development, check the SMTP login once at startup and log a clear line
// (never the password). Skipped in production so cold starts stay fast.
if (process.env.NODE_ENV !== "production") {
  transporter
    .verify()
    .then(() => console.log(`[mail] SMTP connection verified for ${MAIL_USERNAME} @ ${MAIL_HOST}:${MAIL_PORT}`))
    .catch((err) => console.error(`[mail] SMTP verify failed for user "${MAIL_USERNAME}" @ ${MAIL_HOST}:${MAIL_PORT} — ${err.message}`));
}

/** The site's public address, for links in emails. */
export function siteUrl() {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000").trim();
  return (raw.startsWith("http") ? raw : `https://${raw}`).replace(/\/$/, "");
}

// MAIL_DRY_RUN=1 (development only): log emails instead of sending them.
const DRY_RUN = process.env.MAIL_DRY_RUN === "1" && process.env.NODE_ENV !== "production";
function dryRun(to, subject, text) {
  const entry = `[mail:dry-run] to=${to} subject="${subject}"\n${String(text || "").slice(0, 600)}\n[/mail:dry-run]\n`;
  console.log(entry);
  // Also kept in .next/mail-dry-run.log so it can be read without the terminal.
  import("node:fs").then((fs) => fs.promises.appendFile(".next/mail-dry-run.log", entry)).catch(() => {});
}

function fromField() {
  return `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_FROM_ADDRESS}>`;
}

// Fire-and-forget bulk sender for announcements — sends individually (not
// BCC) so each student sees only their own address, and returns per-message
// results so the caller can log a MessageLog row with real counts.
// `message` is { subject, html, text } from a template in lib/emailTemplates.js
// (e.g. announcementEmail), so what is sent matches the admin preview exactly.
// `message` may also be a function (to) => message, for per-person parts such as
// a subscriber's own unsubscribe link.
export async function sendBulkEmail(recipients, message) {
  const results = await Promise.allSettled(
    recipients.map((to) => {
      const { subject, html, text } = typeof message === "function" ? message(to) : message;
      if (DRY_RUN) return dryRun(to, subject, text);
      return transporter.sendMail({ from: fromField(), to, subject, html, text });
    })
  );

  const successCount = results.filter((r) => r.status === "fulfilled").length;
  const failedCount = results.length - successCount;

  return { successCount, failedCount, total: results.length };
}


// Notifies the society inbox about a new Contact-page message. Reply-To is the
// sender, so the exco can simply press Reply. Goes to CONTACT_INBOX_EMAIL, or
// MAIL_FROM_ADDRESS when that isn't set.
export async function sendContactNotification({ name, email, subject, message }) {
  const to = process.env.CONTACT_INBOX_EMAIL?.trim() || process.env.MAIL_FROM_ADDRESS;
  if (!to) return;
  const title = subject || "New message from the website";
  if (DRY_RUN) return dryRun(to, `Website message: ${title}`, message);
  const bodyHtml = `
    <h2 style="margin:0 0 12px 0; color:${BRAND.navy}; font-size:20px;">${escapeHtml(title)}</h2>
    <p style="margin:0 0 16px 0; color:${BRAND.muted}; font-size:14px;">
      From <strong style="color:${BRAND.navy};">${escapeHtml(name)}</strong> &lt;${escapeHtml(email)}&gt;
    </p>
    <p style="margin:0 0 20px 0; color:${BRAND.bodyText}; font-size:15px; line-height:1.6; white-space:pre-wrap;">${escapeHtml(message)}</p>
    <p style="margin:0; color:${BRAND.muted}; font-size:13px;">Reply to this email to answer ${escapeHtml(name)} directly. It is also saved in the portal under Messages.</p>
  `;
  await transporter.sendMail({
    from: fromField(),
    to,
    replyTo: `"${name.replace(/"/g, "")}" <${email}>`,
    subject: `Website message: ${title}`,
    html: emailShell({ preheader: `${name} sent a message from the website.`, bodyHtml }),
    text: `${title}\n\nFrom: ${name} <${email}>\n\n${message}\n\nReply to this email to answer directly.`,
  });
}

// One prepared message ({ subject, html, text }) to one person.
export async function sendEmail(to, { subject, html, text }) {
  if (DRY_RUN) return dryRun(to, subject, text);
  await transporter.sendMail({ from: fromField(), to, subject, html, text });
}

/**
 * Send one of the automatic emails (Content Management → Emails) to one person.
 * Never throws: an email problem must not undo the action that triggered it.
 * Returns true when sent.
 */
export async function sendSystemEmail(kind, to, vars, { buttonUrl, unsubscribe } = {}) {
  if (!to) return false;
  try {
    const content = await getPageContent("emails");
    await sendEmail(to, systemEmail(kind, content, vars, { siteUrl: siteUrl(), buttonUrl, unsubscribe }));
    return true;
  } catch (err) {
    console.error(`[mail] ${kind} email failed:`, err.message);
    return false;
  }
}
