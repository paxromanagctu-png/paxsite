import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, audit, bad } from "@/lib/records";
import { monthStart, monthLabel } from "@/lib/dues";

// Cancel a rate change that hasn't started yet.
export async function DELETE(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const rate = await prisma.duesRate.findUnique({ where: { id } });
  if (!rate) return bad("This rate no longer exists. Please reload.", 404);
  if (rate.startsOn <= monthStart(new Date())) return bad("Rates already in use can't be removed; set a new rate instead.", 409);
  await prisma.duesRate.delete({ where: { id } });
  await audit(session, "UPDATED_DUES", `Cancelled dues change from ${monthLabel(rate.startsOn)}`);
  return NextResponse.json({ ok: true });
}
