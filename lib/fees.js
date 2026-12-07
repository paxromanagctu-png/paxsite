// The Paystack fee, passed on to the payer so the society receives the full amount.
// Used in the browser (to show and charge the total) and on the server (to credit the
// right amount). Paystack takes a percentage of what is charged, so the total is
// amount / (1 - rate), rounded up to the pesewa.
// The rate is NEXT_PUBLIC_PAYSTACK_FEE_PERCENT (default 1.95, Paystack Ghana's local rate);
// set it to 0 to stop passing the fee on.

export function paystackFeeRate() {
  const pct = Number(process.env.NEXT_PUBLIC_PAYSTACK_FEE_PERCENT ?? 1.95);
  return Number.isFinite(pct) && pct >= 0 && pct < 10 ? pct / 100 : 0.0195;
}

/** { total, fee } in GHS for `amount` GHS, so that after the fee `amount` is left. */
export function withFee(amount, rate = paystackFeeRate()) {
  const base = Math.round(Number(amount) * 100);
  if (!(base > 0)) return { total: 0, fee: 0 };
  const total = rate > 0 ? Math.ceil(base / (1 - rate) - 1e-9) : base;
  return { total: total / 100, fee: (total - base) / 100 };
}

/**
 * The amount (GHS) to credit for a confirmed Paystack charge of `paidPesewas`.
 * When the payer covered the fee, the browser sent the intended amount as metadata.base
 * (pesewas); it is used only if what was actually paid covers it plus the fee (a payer can't
 * claim more than they paid). Otherwise the whole charge is credited.
 */
export function creditFor(paidPesewas, meta = {}, rate = paystackFeeRate()) {
  const paid = Math.round(Number(paidPesewas));
  const base = Number(meta?.base);
  if (Number.isInteger(base) && base > 0 && base <= paid) {
    const needed = Math.round(withFee(base / 100, rate).total * 100);
    if (paid >= needed - 1) return base / 100;
  }
  return paid / 100;
}
