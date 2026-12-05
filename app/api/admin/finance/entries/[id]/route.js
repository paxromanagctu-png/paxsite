import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";
import { logActivity } from "@/lib/activity";
import { categoryLabel } from "@/lib/financeCategories";

// PATCH { reason }: void a mistaken entry. It stays on record (marked void) but no longer counts.
export async function PATCH(request, { params }) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const body = await request.json().catch(() => ({}));
  const reason = String(body.reason || "").trim().replace(/\s+/g, " ");
  if (reason.length < 3 || reason.length > 200) return NextResponse.json({ error: "Please say why it's being voided." }, { status: 400 });

  const entry = await prisma.financeEntry.findUnique({ where: { id } });
  if (!entry) return NextResponse.json({ error: "That record doesn't exist." }, { status: 404 });
  if (entry.voidedAt) return NextResponse.json({ error: "That record is already void." }, { status: 409 });

  await prisma.financeEntry.update({ where: { id }, data: { voidedAt: new Date(), voidReason: reason } });
  await logActivity(
    "FINANCE_VOIDED",
    `Voided ${entry.kind === "INCOME" ? "money in" : "money out"} of GHS ${Number(entry.amount).toFixed(2)} (${categoryLabel(entry.kind, entry.category)} · ${entry.description}): ${reason}`,
    session.user.id
  );
  return NextResponse.json({ ok: true });
}
