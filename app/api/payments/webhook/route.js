import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { verifyPaystackTransaction } from "@/lib/paystack";
import { recordPaystackPayment, PaymentError } from "@/lib/payments";
import { logActivity } from "@/lib/activity";

// Paystack calls this for every successful charge, so a payment is recorded even if
// the payer closed the page before the browser could confirm it.
// Set in the Paystack dashboard: Settings → API Keys & Webhooks → Webhook URL
//   https://<your-domain>/api/payments/webhook
export async function POST(request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  const raw = await request.text();
  const signature = request.headers.get("x-paystack-signature") || "";
  if (!secret || !validSignature(raw, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad payload." }, { status: 400 });
  }
  if (event?.event !== "charge.success" || !event.data?.reference) {
    return NextResponse.json({ received: true }); // other events are not used
  }

  try {
    // Re-check with Paystack rather than trusting the payload alone.
    const tx = await verifyPaystackTransaction(event.data.reference);
    const meta = typeof tx.metadata === "object" && tx.metadata ? tx.metadata : {};
    if (meta.type !== "dues" && meta.type !== "donation") {
      return NextResponse.json({ received: true, ignored: "no payment type" });
    }
    await recordPaystackPayment(tx, { type: meta.type });
    return NextResponse.json({ received: true });
  } catch (err) {
    if (err instanceof PaymentError) {
      // Paystack retries non-2xx responses; these won't change, so acknowledge them.
      logActivity("PAYMENT_FAILED", `Webhook could not record ${event.data.reference}: ${err.message}`);
      return NextResponse.json({ received: true, error: err.message });
    }
    console.error("[paystack webhook]", err);
    return NextResponse.json({ error: "Try again later." }, { status: 500 }); // Paystack will retry
  }
}

function validSignature(raw, signature, secret) {
  const expected = crypto.createHmac("sha512", secret).update(raw).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
