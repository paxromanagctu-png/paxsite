import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, cleanFields, audit } from "@/lib/records";
import { PATRON_FIELDS, PATRON_TIERS } from "@/lib/content/recordSpecs";

// Patrons are an internal record of givers (there is no public patrons list).
// Online gifts arrive through Paystack; offline/cash gifts are added here and
// are marked by a paystackReference starting with "MANUAL-".

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const patrons = await prisma.patron.findMany({
    include: { payment: { select: { amount: true, createdAt: true, paymentType: true, paystackReference: true } } },
    orderBy: { payment: { createdAt: "desc" } },
  });
  return NextResponse.json({
    patrons: patrons.map(({ payment, ...p }) => ({
      ...p,
      amount: Number(payment.amount),
      date: payment.createdAt,
      manual: payment.paystackReference.startsWith("MANUAL-"),
    })),
  });
}

export async function POST(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = (await readJson(request)) || {};
  const { data, errors } = cleanFields(body, PATRON_FIELDS);
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) errors.amount = "Enter the amount given in GHS.";
  if (!PATRON_TIERS.includes(body.tier)) errors.tier = "Choose a tier.";
  let date = new Date();
  if (body.date) {
    date = new Date(body.date);
    if (Number.isNaN(date.getTime()) || date > new Date()) errors.date = "Enter the date of the gift (not in the future).";
  }
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });

  const patron = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        amount: Math.round(amount * 100) / 100,
        paystackReference: `MANUAL-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        paymentType: "DONATION",
        donorName: data.displayName,
        status: "SUCCESS",
        createdAt: date,
      },
    });
    return tx.patron.create({
      data: { paymentId: payment.id, displayName: data.displayName, tier: body.tier, showPublicly: body.showPublicly !== false },
    });
  });

  await audit(session, "UPDATED_PATRONS", `Recorded offline gift from ${patron.displayName} (GHS ${amount})`);
  return NextResponse.json({ patron });
}
