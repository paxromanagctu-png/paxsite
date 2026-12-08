import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, audit, bad } from "@/lib/records";
import { getRates, monthStart, periodLabel, clearDuesCache } from "@/lib/dues";
import { readPeriod } from "@/lib/duesPeriodInput";

// Change a period: its name and last month any time (e.g. school vacates earlier or later);
// its amount and first month only before it starts, so months already charged never change.
export async function PATCH(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const rates = await getRates();
  const existing = rates.find((r) => r.id === id);
  if (!existing) return bad("This period no longer exists. Please reload.", 404);
  const body = (await readJson(request)) || {};
  const { data, errors } = readPeriod(
    { name: body.name, amount: body.amount, startsOn: body.startsOn, endsOn: body.endsOn },
    { rates, existing },
  );
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });
  const rate = await prisma.duesRate.update({ where: { id }, data });
  clearDuesCache();
  await audit(session, "UPDATED_DUES", `Changed dues period ${periodLabel(existing)} to ${periodLabel(data)}, GHS ${data.amount} a month`);
  return NextResponse.json({ rate: { ...rate, amount: Number(rate.amount) } });
}

// Remove a period that hasn't started yet.
export async function DELETE(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const rate = await prisma.duesRate.findUnique({ where: { id } });
  if (!rate) return bad("This period no longer exists. Please reload.", 404);
  if (rate.startsOn <= monthStart(new Date())) return bad("A period that has started can't be removed. You can change its last month instead.", 409);
  await prisma.duesRate.delete({ where: { id } });
  clearDuesCache();
  await audit(session, "UPDATED_DUES", `Removed dues period ${periodLabel(rate)}`);
  return NextResponse.json({ ok: true });
}
