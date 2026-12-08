import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron";
import { runDueSends } from "@/lib/announcementSend";

// Every 15 minutes (vercel.json "schedules"): sends the scheduled announcement emails and SMS
// that are due. Called by Vercel with "Authorization: Bearer <CRON_SECRET>".
export const maxDuration = 300;

export async function GET(request) {
  if (!cronAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sent = await runDueSends();
  if (sent.length) console.log("[cron] scheduled sends:", JSON.stringify(sent.map((s) => [s.channel, s.status])));
  return NextResponse.json({ sent });
}
