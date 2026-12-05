import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, cleanFields, audit, bad } from "@/lib/records";
import { PATRON_FIELDS, PATRON_TIERS } from "@/lib/content/recordSpecs";

// Edit the name, tier or "show publicly" flag. The payment itself is never changed here.
export async function PATCH(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const body = (await readJson(request)) || {};
  const { data, errors } = cleanFields(body, PATRON_FIELDS, { partial: true });
  if ("tier" in body) {
    if (!PATRON_TIERS.includes(body.tier)) errors.tier = "Choose a tier.";
    else data.tier = body.tier;
  }
  if ("showPublicly" in body) {
    if (typeof body.showPublicly !== "boolean") errors.showPublicly = "Invalid value.";
    else data.showPublicly = body.showPublicly;
  }
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });

  const found = await prisma.patron.findUnique({ where: { id } });
  if (!found) return bad("This patron no longer exists. Please reload.", 404);
  const patron = await prisma.patron.update({ where: { id }, data });
  await audit(session, "UPDATED_PATRONS", `Edited patron ${patron.displayName}`);
  return NextResponse.json({ patron });
}

// Only offline gifts entered by hand can be deleted (they may have been typed wrongly).
// Online Paystack gifts are real payment records and stay in the books.
export async function DELETE(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const patron = await prisma.patron.findUnique({ where: { id }, include: { payment: true } });
  if (!patron) return bad("This patron no longer exists. Please reload.", 404);
  if (!patron.payment.paystackReference.startsWith("MANUAL-")) {
    return bad("Online gifts are payment records and can't be deleted. You can edit the name or tier instead.", 409);
  }
  await prisma.$transaction([prisma.patron.delete({ where: { id } }), prisma.payment.delete({ where: { id: patron.paymentId } })]);
  await audit(session, "UPDATED_PATRONS", `Deleted offline gift from ${patron.displayName}`);
  return NextResponse.json({ ok: true });
}
