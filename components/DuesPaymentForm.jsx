"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { withFee } from "@/lib/fees";

const ghs = (n) => `GH₵ ${Number(n || 0).toFixed(2)}`;

// Dues are a monthly amount for each semester. Students can pay any amount: what they owe, one or more months,
// or more. Anything beyond what they owe either pays the coming months ahead or,
// if they choose, is a gift to the society.
export default function DuesPaymentForm() {
  const { data: session } = useSession();
  const [dues, setDues] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payAmount, setPayAmount] = useState("");
  const [extraAs, setExtraAs] = useState("ahead"); // ahead | gift
  const [status, setStatus] = useState("idle"); // idle | processing | success | error
  const [message, setMessage] = useState("");

  async function fetchDues() {
    try {
      const res = await fetch("/api/student/dues");
      if (!res.ok) throw new Error("Failed to load dues.");
      const data = await res.json();
      setDues(data);
      if (!payAmount) setPayAmount(String(data.balance > 0 ? data.balance : data.rate || ""));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDues();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const owing = Math.max(0, dues?.balance || 0);
  const extra = Math.round((Number(payAmount) - owing) * 100) / 100;
  // Paystack's fee is added on top, so the society receives the full amount.
  const { total, fee } = withFee(payAmount, dues?.feeRate);

  async function handlePay(event) {
    event.preventDefault();
    setMessage("");
    const amount = Math.round(Number(payAmount) * 100) / 100;

    if (!amount || amount < 1) {
      setStatus("error");
      setMessage("Please enter an amount of at least GH₵ 1.");
      return;
    }
    if (!session?.user?.email) {
      setStatus("error");
      setMessage("You must be logged in to pay dues.");
      return;
    }

    setStatus("processing");
    // Loaded on demand: the library needs window, so it can't load during server rendering.
    const { default: PaystackPop } = await import("@paystack/inline-js");
    const popup = new PaystackPop();
    popup.newTransaction({
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
      email: session.user.email,
      amount: Math.round(withFee(amount, dues.feeRate).total * 100), // GHS -> pesewas, with the fee
      currency: "GHS",
      // Lets the Paystack webhook record the payment if this page is closed before it confirms.
      // base: what counts towards dues (the amount before the fee).
      metadata: { type: "dues", extra: extra > 0 ? extraAs : "ahead", base: Math.round(amount * 100) },
      onSuccess: (transaction) => {
        fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: transaction.reference, type: "dues", extra: extra > 0 ? extraAs : "ahead" }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.error) throw new Error(data.error);
            setStatus("success");
            setMessage(data.gift > 0 ? `Payment recorded — and thank you for your gift of ${ghs(data.gift)}!` : "Payment recorded — thank you!");
            setPayAmount("");
            fetchDues();
          })
          .catch((err) => {
            setStatus("error");
            setMessage(err.message || "Payment succeeded but couldn't be recorded. Please contact an exco member.");
          });
      },
      onCancel: () => setStatus("idle"),
    });
  }

  if (loading) return <p className="font-body-sm text-body-sm text-on-surface-variant">Loading dues status...</p>;

  if (!dues?.duesSet) {
    return <p className="font-body-sm text-body-sm text-on-surface-variant">Dues haven't been set yet — check back soon or contact an exco member.</p>;
  }

  const owes = dues.balance > 0;
  const quick = [
    owes && { label: "What I owe", amount: dues.balance },
    dues.rate > 0 && { label: "1 month", amount: dues.rate },
    dues.rate > 0 && { label: "3 months", amount: dues.rate * 3 },
    dues.rate > 0 && { label: "6 months", amount: dues.rate * 6 },
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
        <div className="bg-surface p-4 rounded-xl border border-outline-variant/30">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase mb-1">{dues.inSession ? "Dues per month" : "Next semester"}</p>
          <p className="font-headline-sm text-headline-sm text-primary">{ghs(dues.rate)}</p>
        </div>
        <div className="bg-surface p-4 rounded-xl border border-outline-variant/30">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase mb-1">Paid so far</p>
          <p className="font-headline-sm text-headline-sm text-tertiary">{ghs(dues.paid)}</p>
        </div>
        <div className="bg-primary-container p-4 rounded-xl">
          <p className="font-label-md text-label-md text-primary-fixed-dim uppercase mb-1">{owes ? "You owe" : "Balance"}</p>
          <p className="font-headline-sm text-headline-sm text-secondary-container">{owes ? ghs(dues.balance) : "All paid"}</p>
        </div>
      </div>

      <p className="font-body-sm text-body-sm text-center text-on-surface-variant">
        {owes
          ? `That's about ${dues.monthsBehind} month${dues.monthsBehind === 1 ? "" : "s"} of dues.`
          : dues.paidThroughLabel
            ? `You're paid up to ${dues.paidThroughLabel}. Thank you!`
            : "You're all paid up. Thank you!"}
        {dues.current
          ? ` ${dues.current.name || "This semester"}: ${ghs(dues.current.amount)} a month${dues.current.to ? ` until ${dues.current.to}` : ""}.`
          : dues.next
            ? ` No dues during the holiday. ${dues.next.name || "The next semester"}: ${ghs(dues.next.amount)} a month from ${dues.next.from}.`
            : ""}
      </p>

      <form onSubmit={handlePay} className="space-y-3">
        <div>
          <label className="block font-label-md text-label-md text-on-surface mb-2 uppercase" htmlFor="dues-amount">
            Amount to pay (GH₵)
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {quick.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => setPayAmount(String(Math.round(q.amount * 100) / 100))}
                className={`px-3 py-1.5 rounded-full border text-[13px] ${
                  Number(payAmount) === Math.round(q.amount * 100) / 100
                    ? "bg-primary text-on-primary border-primary"
                    : "border-outline-variant text-on-surface-variant"
                }`}
              >
                {q.label} · {ghs(q.amount)}
              </button>
            ))}
          </div>
          <input
            id="dues-amount"
            className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            type="number"
            min="1"
            step="0.01"
            inputMode="decimal"
            value={payAmount}
            onChange={(e) => setPayAmount(e.target.value)}
          />
          <p className="text-[12px] text-on-surface-variant mt-1">
            You can pay any amount.
            {fee > 0 && ` Paystack's fee of ${ghs(fee)} is added, so Pax Romana receives the full ${ghs(payAmount)}.`}
          </p>
        </div>

        {extra > 0 && (
          <fieldset className="rounded-xl border border-outline-variant/50 p-4 space-y-2">
            <legend className="px-1 font-label-md text-label-md text-on-surface">
              {owing > 0 ? `That's ${ghs(extra)} more than you owe.` : `You're already paid up — what should ${ghs(extra)} be?`}
            </legend>
            {[
              ["ahead", "Pay ahead", "It counts towards your coming months."],
              ["gift", "A gift to the society", "It doesn't count towards your dues. Thank you for your generosity!"],
            ].map(([value, label, hint]) => (
              <label key={value} className="flex items-start gap-3 cursor-pointer">
                <input type="radio" name="extra" value={value} checked={extraAs === value} onChange={() => setExtraAs(value)} className="mt-1 accent-primary" />
                <span>
                  <span className="block font-body-md text-body-md text-on-surface">{label}</span>
                  <span className="block text-[12px] text-on-surface-variant">{hint}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}

        {message && <p className={`font-body-sm text-body-sm ${status === "success" ? "text-primary" : "text-error"}`}>{message}</p>}

        <button
          type="submit"
          disabled={status === "processing"}
          className="w-full bg-primary text-on-primary px-6 py-3 rounded-full font-label-md text-label-md hover:bg-primary/90 transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-sm">payment</span>
          {status === "processing" ? "Processing..." : `Pay ${ghs(total || Number(payAmount) || 0)}`}
        </button>
      </form>
    </div>
  );
}
