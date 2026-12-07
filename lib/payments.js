// Server-only: record a Paystack payment once it has been confirmed with Paystack.
// Used by both the browser confirmation (/api/payments/verify) and the Paystack
// webhook (/api/payments/webhook), whichever arrives first. Recording twice is
// harmless: a payment reference can only ever be stored once.
import { prisma } from "@/lib/prisma";
import { tierForAmount } from "@/lib/paystack";
import { recordDuesPayment } from "@/lib/dues";
import { logActivity } from "@/lib/activity";
import { sendDuesReceipt, sendDonationReceipt } from "@/lib/receipts";
import { creditFor } from "@/lib/fees";

const ghs = (n) => `GHS ${Number(n).toFixed(2)}`;

export class PaymentError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

/**
 * `tx` is the transaction as returned by Paystack's verify API.
 * `intent` says what it is for: { type: "dues" | "donation", extra, name, isAnonymous }.
 * For dues, `sessionUser` (when called from the browser) must be the payer.
 * Returns { already, kind, ... }.
 */
export async function recordPaystackPayment(tx, intent, sessionUser = null) {
  if (tx.status !== "success") throw new PaymentError("Payment was not successful.");
  if (tx.currency && tx.currency !== "GHS") throw new PaymentError("Unexpected currency.");
  const reference = tx.reference;
  const charged = Math.round(tx.amount) / 100; // pesewas -> GHS
  if (!(charged > 0)) throw new PaymentError("Invalid amount.");

  const existing = await prisma.payment.findFirst({ where: { paystackReference: { in: [reference, `${reference}-GIFT`] } } });
  if (existing) return { already: true, kind: existing.paymentType === "DUES" ? "dues" : "donation" };

  const meta = readMeta(tx.metadata);
  // When the payer added the Paystack fee, only the amount before the fee counts.
  const amount = creditFor(tx.amount, meta);
  const feeNote = charged > amount ? ` (+ ${ghs(charged - amount)} Paystack fee)` : "";
  const type = meta.type === "dues" || meta.type === "donation" ? meta.type : intent.type;
  const payerEmail = (tx.customer?.email || "").toLowerCase();

  try {
    if (type === "dues") {
      // The payment belongs to the account whose email paid it.
      const user = await prisma.user.findFirst({
        where: { email: { equals: payerEmail, mode: "insensitive" }, role: "STUDENT" },
        select: { id: true, name: true, email: true },
      });
      if (!user) throw new PaymentError("No member account matches this payment.", 404);
      if (sessionUser && sessionUser.id !== user.id) throw new PaymentError("This payment belongs to another account.", 403);
      const extra = (meta.extra || intent.extra) === "gift" ? "gift" : "ahead";
      const result = await recordDuesPayment({ user, amount, reference, extra });
      await logActivity(
        "PAYMENT_RECEIVED",
        `${user.name} paid ${ghs(amount)} dues online${result.gift ? ` (incl. ${ghs(result.gift)} gift)` : ""}${feeNote}`,
        user.id
      );
      await sendDuesReceipt(user, { amount, reference, gift: result.gift, ledger: result.ledger });
      return { already: false, kind: "dues", user, amount, ...result };
    }

    if (type === "donation") {
      const isAnonymous = Boolean(meta.isAnonymous ?? intent.isAnonymous);
      const name = String(meta.name || intent.name || "").trim().slice(0, 100) || "A friend of Pax Romana";
      const payment = await prisma.$transaction(async (db) => {
        const p = await db.payment.create({
          data: { amount, paystackReference: reference, paymentType: "DONATION", donorName: isAnonymous ? null : name, isAnonymous, status: "SUCCESS" },
        });
        await db.patron.create({
          data: { paymentId: p.id, displayName: isAnonymous ? "Anonymous" : name, tier: tierForAmount(amount), showPublicly: !isAnonymous },
        });
        return p;
      });
      await logActivity("PAYMENT_RECEIVED", `${isAnonymous ? "An anonymous donor" : name} gave ${ghs(amount)} online${feeNote}`);
      if (payerEmail) await sendDonationReceipt(payerEmail, { name: isAnonymous ? "" : name, amount, reference });
      return { already: false, kind: "donation", payment, amount, email: payerEmail, name: isAnonymous ? null : name };
    }
  } catch (err) {
    // Both the browser and the webhook recorded it at the same moment: already done.
    if (err?.code === "P2002") return { already: true, kind: type };
    throw err;
  }
  throw new PaymentError("Invalid payment type.");
}

/** Paystack returns metadata as an object, or sometimes as a JSON string. */
function readMeta(m) {
  if (typeof m === "string") {
    try {
      m = JSON.parse(m);
    } catch {
      return {};
    }
  }
  return m && typeof m === "object" ? m : {};
}
