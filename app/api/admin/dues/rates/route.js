import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, audit } from "@/lib/records";
import { getRates, monthStart, addMonths, monthLabel } from "@/lib/dues";

// Set the monthly dues from a month onwards: { amount, startsOn: "YYYY-MM" }.
// The first rate may start in the past (e.g. the start of the academic year);
// later changes start this month or later, so months already billed keep their rate.
export async function POST(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = (await readJson(request)) || {};
  const errors = {};

  const amount = Math.round(Number(body.amount) * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10000) errors.amount = "Enter the monthly dues in GHS.";

  const startsOn = /^\d{4}-\d{2}$/.test(body.startsOn || "") ? new Date(`${body.startsOn}-01T00:00:00Z`) : null;
  const thisMonth = monthStart(new Date());
  const rates = await getRates();
  if (!startsOn) errors.startsOn = "Choose the month it starts.";
  else if (rates.length && startsOn < thisMonth) errors.startsOn = "Changes can start this month or later; earlier months keep the rate they had.";
  else if (startsOn < addMonths(thisMonth, -24)) errors.startsOn = "Choose a month within the last two years.";
  else if (startsOn > addMonths(thisMonth, 24)) errors.startsOn = "Choose a month within the next two years.";
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });

  const rate = await prisma.duesRate.upsert({ where: { startsOn }, create: { amount, startsOn }, update: { amount } });
  await audit(session, "UPDATED_DUES", `Monthly dues GHS ${amount} from ${monthLabel(startsOn)}`);
  return NextResponse.json({ rate: { ...rate, amount: Number(rate.amount) } });
}
