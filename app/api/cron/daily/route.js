import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron";
import { runMembershipCheck } from "@/lib/membership";
import { checkSmsBalance } from "@/lib/smsBalance";

// The one daily job (vercel.json): close ended memberships and send dues reminders,
// warn admins if the SMS balance is low. Its database queries also keep the database awake.
export const maxDuration = 300;

export async function GET(request) {
  if (!cronAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [membership, sms] = await Promise.allSettled([runMembershipCheck(), checkSmsBalance()]);
  const result = {
    membership: membership.status === "fulfilled" ? membership.value : { error: String(membership.reason?.message || membership.reason) },
    sms: sms.status === "fulfilled" ? sms.value : { error: String(sms.reason?.message || sms.reason) },
  };
  console.log("[cron] daily:", JSON.stringify({ closed: result.membership.closed?.length, reminded: result.membership.reminded?.length, sms: result.sms }));
  return NextResponse.json(result);
}
