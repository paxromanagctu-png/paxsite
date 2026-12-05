import { NextResponse } from "next/server";
import { runMembershipCheck } from "@/lib/membership";
import { cronAuthorized } from "@/lib/cron";

// Also part of /api/cron/daily. Close logins whose membership has ended and send dues reminders.
// ?dryRun=1 lists who would be affected without changing or sending anything.
export async function GET(request) {
  if (!cronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const dryRun = new URL(request.url).searchParams.get("dryRun") === "1";
  const summary = await runMembershipCheck({ dryRun });
  console.log(`[cron] membership: ${summary.closed.length} closed, ${summary.reminded.length} reminded`);
  return NextResponse.json(summary);
}
