"use client";

import { useState } from "react";
import { withFee } from "@/lib/fees";

const DEFAULT_LABELS = {
  customAmount: "Custom Amount (GHS)",
  customPlaceholder: "Enter amount",
  name: "Full Name",
  email: "Email Address",
  anonymous: "Give anonymously",
  button: "Give GHS {amount} Now", // {amount} is replaced with the chosen amount
  success: "Thank you for your generous gift!",
};

/** amounts: quick-pick amounts in GHS; labels: editable wording (Content → Support Us). */
export default function DonateForm({ amounts = [50, 100, 200], labels: labelsProp }) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const QUICK_AMOUNTS = amounts.length ? amounts : [50, 100, 200];
  const [amount, setAmount] = useState(QUICK_AMOUNTS[Math.min(1, QUICK_AMOUNTS.length - 1)]);
  const [customAmount, setCustomAmount] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [coverFee, setCoverFee] = useState(true); // the donor can untick it
  const [status, setStatus] = useState("idle"); // idle | processing | success | error
  const [message, setMessage] = useState("");

  const effectiveAmount = customAmount ? Number(customAmount) : amount;
  const { total, fee } = withFee(effectiveAmount);
  const charge = coverFee && fee > 0 ? total : effectiveAmount;

  async function handlePay(event) {
    event.preventDefault();
    setMessage("");

    if (!effectiveAmount || effectiveAmount <= 0) {
      setStatus("error");
      setMessage("Please enter a valid amount.");
      return;
    }
    if (!email) {
      setStatus("error");
      setMessage("Email address is required for the payment receipt.");
      return;
    }

    setStatus("processing");

    // Loaded dynamically, at click time, so its module code never runs
    // during Next.js's server-side prerender (where `window` doesn't exist).
    const { default: PaystackPop } = await import("@paystack/inline-js");

    const popup = new PaystackPop();
    popup.newTransaction({
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
      email,
      amount: Math.round(charge * 100), // GHS -> pesewas (with Paystack's fee, if the donor chose to cover it)
      currency: "GHS",
      // Lets the Paystack webhook record the gift if this page is closed before it confirms.
      metadata: {
        type: "donation",
        name: isAnonymous ? "Anonymous" : name,
        isAnonymous,
        ...(charge > effectiveAmount ? { base: Math.round(effectiveAmount * 100) } : {}),
      },
      onSuccess: (transaction) => {
        fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reference: transaction.reference,
            type: "donation",
            name,
            email,
            isAnonymous,
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.error) throw new Error(data.error);
            setStatus("success");
            setMessage(labels.success);
          })
          .catch((err) => {
            setStatus("error");
            setMessage(
              err.message || "Payment succeeded but couldn't be recorded. Please contact us."
            );
          });
      },
      onCancel: () => {
        setStatus("idle");
      },
    });
  }

  return (
    <form className="space-y-stack-md" onSubmit={handlePay}>
      <div className={`grid gap-3 ${QUICK_AMOUNTS.length >= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {QUICK_AMOUNTS.map((amt) => (
          <button
            key={amt}
            type="button"
            onClick={() => {
              setAmount(amt);
              setCustomAmount("");
            }}
            className={
              amount === amt && !customAmount
                ? "bg-primary border border-primary rounded-lg py-3 font-label-md text-label-md text-secondary-container transition-colors shadow-sm"
                : "border border-outline-variant rounded-lg py-3 font-label-md text-label-md text-primary hover:bg-surface-container-low transition-colors"
            }
          >
            GHS {amt}
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="donate-amount" className="block font-label-md text-label-md text-on-surface mb-2 uppercase">
          {labels.customAmount}
        </label>
        <input
          className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          id="donate-amount"
          placeholder={labels.customPlaceholder}
          type="number"
          min="1"
          value={customAmount}
          onChange={(e) => setCustomAmount(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="donate-name" className="block font-label-md text-label-md text-on-surface mb-2 uppercase">
            {labels.name}
          </label>
          <input
            className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            id="donate-name"
          placeholder="John Doe"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required={!isAnonymous}
            disabled={isAnonymous}
          />
        </div>
        <div>
          <label htmlFor="donate-email" className="block font-label-md text-label-md text-on-surface mb-2 uppercase">
            {labels.email}
          </label>
          <input
            className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            id="donate-email"
          placeholder="john@example.com"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="flex items-center space-x-3 py-2">
        <input
          className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary bg-surface-container-low"
          id="anonymous"
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
        />
        <label
          className="font-body-sm text-body-sm text-on-surface-variant cursor-pointer"
          htmlFor="anonymous"
        >
          {labels.anonymous}
        </label>
      </div>

      {fee > 0 && (
        <div className="flex items-start space-x-3">
          <input
            className="w-5 h-5 mt-0.5 rounded border-outline-variant text-primary focus:ring-primary bg-surface-container-low"
            id="cover-fee"
            type="checkbox"
            checked={coverFee}
            onChange={(e) => setCoverFee(e.target.checked)}
          />
          <label className="font-body-sm text-body-sm text-on-surface-variant cursor-pointer" htmlFor="cover-fee">
            Add GHS {fee.toFixed(2)} to cover Paystack&apos;s fee, so Pax Romana receives the full GHS {Number(effectiveAmount).toFixed(2)}
          </label>
        </div>
      )}

      {message && (
        <p
          className={`font-body-sm text-body-sm ${
            status === "success" ? "text-primary" : "text-error"
          }`}
        >
          {message}
        </p>
      )}

      <button
        className="w-full bg-primary text-secondary-container font-label-md text-label-md uppercase tracking-wider py-4 rounded-full transition-all hover:bg-primary/90 active:scale-[0.98] shadow-md flex justify-center items-center space-x-2 disabled:opacity-60"
        type="submit"
        disabled={status === "processing"}
      >
        <span>{status === "processing" ? "Processing..." : labels.button.replace("{amount}", charge > effectiveAmount ? charge.toFixed(2) : String(effectiveAmount || 0))}</span>
        <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>
          volunteer_activism
        </span>
      </button>
    </form>
  );
}