// Server-only: how long activity log entries are kept. Cleanup happens ONLY here, in the
// daily job, by fixed rules: no admin can delete entries, and nothing on the platform
// offers to. To change a rule, change this file (the change is then in git history).
//
//   Routine sign-ins (successful, failed, paused)      6 months
//   Website content edits and automatic notices        2 years
//   Everything else (money, members, approvals,        kept for good
//   admin access, two-step sign-in, passwords)
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

const DAY = 24 * 60 * 60 * 1000;

export const RETENTION = [
  { days: 183, label: "routine sign-in entries older than 6 months", actions: ["SIGNED_IN", "SIGN_IN_FAILED", "SIGN_IN_LOCKED"] },
  {
    days: 730,
    label: "website-content and automatic entries older than 2 years",
    actions: [
      "UPDATED_PAGE_TEXT",
      "UPDATED_EXECUTIVES",
      "UPDATED_PEOPLE",
      "UPDATED_HISTORY",
      "HISTORY_SUBMITTED",
      "UPDATED_GALLERY",
      "UPDATED_MEDIA",
      "DUES_REMINDER_SENT",
      "LOG_PRUNED",
    ],
  },
];

/** Daily job: applies RETENTION. Returns how many entries were removed. */
export async function pruneAuditLog(now = new Date()) {
  let total = 0;
  for (const rule of RETENTION) {
    const { count } = await prisma.auditLog.deleteMany({
      where: { action: { in: rule.actions }, timestamp: { lt: new Date(now.getTime() - rule.days * DAY) } },
    });
    if (count) await logActivity("LOG_PRUNED", `Removed ${count} ${rule.label}`);
    total += count;
  }
  return total;
}
