// Server-only helper — verifies a transaction reference directly against
// Paystack's API. Never trust a "success" reported by the browser alone.
export async function verifyPaystackTransaction(reference) {
  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
      cache: "no-store",
    }
  );

  const data = await res.json();

  if (!res.ok || !data.status) {
    throw new Error(data.message || "Paystack verification request failed.");
  }

  return data.data; // { status: "success" | "failed" | ..., amount, reference, ... }
}

// Simple tier assignment for patron recognition — every donation qualifies
// for a tier, adjust thresholds any time without touching the payment flow.
export function tierForAmount(amountGHS) {
  if (amountGHS >= 500) return "GOLD";
  if (amountGHS >= 200) return "SILVER";
  return "BRONZE";
}