import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { getSmsBalance, LOW_SMS_CREDITS } from "@/lib/arkesel";
import { audienceCounts } from "@/lib/announcementSend";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const [{ balance, mainBalance, error }, counts] = await Promise.all([
    getSmsBalance().catch(() => ({ balance: null, mainBalance: null, error: true })),
    audienceCounts(),
  ]);
  const recipients = counts.sms.STUDENTS;
  const threshold = LOW_SMS_CREDITS();

  return NextResponse.json({
    balance, // SMS credits left
    mainBalance, // GHS
    threshold,
    isLow: balance !== null ? balance < threshold : false,
    checkFailed: Boolean(error),
    configured: Boolean(process.env.ARKESEL_API_KEY),
    recipients, // students with a phone number
    counts, // { email: {STUDENTS, EXCO, NEWSLETTER}, sms: {STUDENTS, EXCO} }
    checkedAt: new Date().toISOString(),
  });
}
