import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron";
import { runMembershipCheck } from "@/lib/membership";
import { checkSmsBalance } from "@/lib/smsBalance";
import { pruneAuditLog } from "@/lib/auditRetention";
import { runDueSends } from "@/lib/announcementSend";

// The one daily job (vercel.json): close ended memberships and send dues reminders,
// warn admins if the SMS balance is low, remove old activity log entries by the fixed rules in lib/auditRetention.js. Its database queries also keep the database awake.
export const maxDuration = 300;

export async function GET(request) {
  if (!cronAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [membership, sms, pruned, scheduled] = await Promise.allSettled([runMembershipCheck(), checkSmsBalance(), pruneAuditLog(), runDueSends()]);
  const result = {
    membership: membership.status === "fulfilled" ? membership.value : { error: String(membership.reason?.message || membership.reason) },
    sms: sms.status === "fulfilled" ? sms.value : { error: String(sms.reason?.message || sms.reason) },
    scheduledSends: scheduled.status === "fulfilled" ? scheduled.value.length : { error: String(scheduled.reason?.message || scheduled.reason) },
    logEntriesRemoved: pruned.status === "fulfilled" ? pruned.value : { error: String(pruned.reason?.message || pruned.reason) },
  };
  console.log("[cron] daily:", JSON.stringify({ closed: result.membership.closed?.length, reminded: result.membership.reminded?.length, sms: result.sms, logEntriesRemoved: result.logEntriesRemoved }));
  return NextResponse.json(result);
}
