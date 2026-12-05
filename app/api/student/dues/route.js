import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { ledgerFor, getRates, monthStart, monthLabel } from "@/lib/dues";

// The signed-in student's monthly dues: balance, this month's rate and how far they've paid.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [ledger, rates] = await Promise.all([ledgerFor(session.user.id), getRates()]);
  const thisMonth = monthStart(new Date());
  const next = rates.find((r) => r.startsOn > thisMonth);
  return NextResponse.json({
    ...ledger,
    duesSet: rates.length > 0,
    paidThroughLabel: ledger.paidThrough ? monthLabel(ledger.paidThrough) : null,
    nextChange: next ? { amount: next.amount, from: monthLabel(next.startsOn) } : null,
  });
}
