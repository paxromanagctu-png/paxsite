import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, audit } from "@/lib/records";
import { getRates, periodLabel, clearDuesCache } from "@/lib/dues";
import { readPeriod } from "@/lib/duesPeriodInput";

// Add a dues period: { name, amount (per month), startsOn: "YYYY-MM", endsOn: "YYYY-MM" }.
// Students are charged the amount for every month from the first to the last month.
export async function POST(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = (await readJson(request)) || {};
  const rates = await getRates();
  const { data, errors } = readPeriod(
    { name: body.name, amount: body.amount ?? "", startsOn: body.startsOn ?? "", endsOn: body.endsOn ?? "" },
    { rates },
  );
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });

  // Periods set before the last month existed run on until the next one: end them here.
  const open = rates.filter((r) => !r.endsOn && r.startsOn < data.startsOn);
  const rate = await prisma.$transaction(async (tx) => {
    if (open.length) {
      const end = new Date(Date.UTC(data.startsOn.getUTCFullYear(), data.startsOn.getUTCMonth() - 1, 1));
      await tx.duesRate.updateMany({ where: { id: { in: open.map((r) => r.id) } }, data: { endsOn: end } });
    }
    return tx.duesRate.create({ data });
  });
  clearDuesCache();
  await audit(session, "UPDATED_DUES", `Added dues period ${periodLabel(data)}: GHS ${data.amount} a month`);
  return NextResponse.json({ rate: { ...rate, amount: Number(rate.amount) } });
}
