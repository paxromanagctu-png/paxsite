import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { verifyPaystackTransaction } from "@/lib/paystack";
import { recordPaystackPayment, PaymentError } from "@/lib/payments";
import { logActivity } from "@/lib/activity";

// Called by the browser right after Paystack's popup reports success. The payment is
// confirmed directly with Paystack before anything is recorded. If this call never
// arrives (closed tab, lost connection), the Paystack webhook records it instead.
export async function POST(request) {
  let reference = "";
  try {
    const body = await request.json().catch(() => ({}));
    reference = typeof body.reference === "string" ? body.reference.trim() : "";
    const type = body.type;
    if (!/^[\w.=-]{6,100}$/.test(reference) || !["dues", "donation"].includes(type)) {
      return NextResponse.json({ error: "Missing or invalid payment details." }, { status: 400 });
    }

    let sessionUser = null;
    if (type === "dues") {
      const session = await getServerSession(authOptions);
      if (!session?.user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
      sessionUser = session.user;
    }

    const tx = await verifyPaystackTransaction(reference);
    const result = await recordPaystackPayment(tx, { type, extra: body.extra, name: body.name, isAnonymous: body.isAnonymous }, sessionUser);
    return NextResponse.json({
      message: result.already ? "Already recorded." : "Payment recorded.",
      dues: result.dues,
      gift: result.gift,
      ledger: result.ledger,
    });
  } catch (err) {
    if (err instanceof PaymentError) {
      if (err.status === 403) logActivity("PAYMENT_FAILED", `Payment ${reference} was claimed by a different account`);
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Payment verification failed:", err);
    return NextResponse.json({ error: "We couldn't confirm the payment yet. If you were charged, it will appear shortly." }, { status: 502 });
  }
}
