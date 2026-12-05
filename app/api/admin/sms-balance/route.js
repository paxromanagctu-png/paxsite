import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { getSmsBalance } from "@/lib/arkesel";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { balance, error } = await getSmsBalance();
  const threshold = Number(process.env.ARKESEL_LOW_BALANCE_THRESHOLD || 20);

  return NextResponse.json({
    balance,
    threshold,
    isLow: balance !== null ? balance < threshold : false,
    checkFailed: Boolean(error),
  });
}
