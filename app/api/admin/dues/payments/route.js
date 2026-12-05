import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, audit, bad } from "@/lib/records";
import { recordDuesPayment } from "@/lib/dues";
import { sendDuesReceipt } from "@/lib/receipts";

// Record dues paid in cash or by bank transfer: { userId, amount }.
// Any amount is accepted. Anything beyond what they owe pays months ahead,
// or is recorded as a gift when { extra: "gift" }.
export async function POST(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = (await readJson(request)) || {};
  const amount = Math.round(Number(body.amount) * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) return bad("Enter the amount received in GHS.");
  const user = typeof body.userId === "string" ? await prisma.user.findUnique({ where: { id: body.userId } }) : null;
  if (!user || user.role !== "STUDENT") return bad("Student not found.", 404);

  const reference = `MANUAL-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const { dues, gift, ledger } = await recordDuesPayment({
    user,
    amount,
    reference,
    extra: body.extra === "gift" ? "gift" : "ahead",
  });
  await audit(session, "UPDATED_DUES", `Recorded cash GHS ${amount} from ${user.name}${gift ? ` (GHS ${dues} dues, GHS ${gift} gift)` : ""}`);
  await sendDuesReceipt(user, { amount, reference, gift, ledger });
  return NextResponse.json({ ok: true, dues, gift, ledger });
}
