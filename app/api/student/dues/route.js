import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { ledgerFor, getRates, monthStart, monthLabel, periodFor } from "@/lib/dues";
import { paystackFeeRate } from "@/lib/fees";

// The signed-in student's dues: balance, the current (or next) semester and how far they've paid.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [ledger, rates] = await Promise.all([ledgerFor(session.user.id), getRates()]);
  const thisMonth = monthStart(new Date());
  const current = periodFor(rates, thisMonth);
  const next = rates.find((r) => r.startsOn > thisMonth);
  const describe = (r) => r && { name: r.name, amount: r.amount, from: monthLabel(r.startsOn), to: r.endsOn ? monthLabel(r.endsOn) : null };
  return NextResponse.json({
    ...ledger,
    // The monthly amount to show and to suggest paying ahead with: this semester's, or the next one's during a holiday.
    rate: ledger.rate || current?.amount || next?.amount || 0,
    inSession: Boolean(current),
    duesSet: rates.length > 0,
    paidThroughLabel: ledger.paidThrough ? monthLabel(ledger.paidThrough) : null,
    current: describe(current),
    next: describe(next),
    feeRate: paystackFeeRate(),
  });
}
