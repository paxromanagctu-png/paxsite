import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron";
import { checkSmsBalance } from "@/lib/smsBalance";

// Also part of /api/cron/daily; kept so it can be run on its own.
export async function GET(request) {
  if (!cronAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await checkSmsBalance());
}
