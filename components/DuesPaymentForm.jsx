"use client";

import { useEffect, useState } from "react";
import PaystackPop from "@paystack/inline-js";
import { useSession } from "next-auth/react";

export default function DuesPaymentForm() {
  const { data: session } = useSession();
  const [duesRecord, setDuesRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payAmount, setPayAmount] = useState("");
  const [status, setStatus] = useState("idle"); // idle | processing | success | error
  const [message, setMessage] = useState("");

  async function fetchDues() {
    try {
      const res = await fetch("/api/student/dues");
      if (!res.ok) throw new Error("Failed to load dues.");
      const dues = await res.json(); // array, most recent first
      setDuesRecord(dues?.[0] || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDues();
  }, []);

  const outstanding = duesRecord
    ? Number(duesRecord.amountOwed) - Number(duesRecord.amountPaid)
    : 0;

  function handlePay(event) {
    event.preventDefault();
    setMessage("");

    const amount = Number(payAmount) || outstanding;

    if (!amount || amount <= 0) {
      setStatus("error");
      setMessage("Please enter a valid amount.");
      return;
    }
    if (!session?.user?.email) {
      setStatus("error");
      setMessage("You must be logged in to pay dues.");
      return;
    }

    setStatus("processing");

    const popup = new PaystackPop();
    popup.newTransaction({
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
      email: session.user.email,
      amount: Math.round(amount * 100), // GHS -> pesewas
      currency: "GHS",
      onSuccess: (transaction) => {
        fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reference: transaction.reference,
            type: "dues",
            duesRecordId: duesRecord.id,
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.error) throw new Error(data.error);
            setStatus("success");
            setMessage("Payment recorded — thank you!");
            setPayAmount("");
            fetchDues();
          })
          .catch((err) => {
            setStatus("error");
            setMessage(
              err.message || "Payment succeeded but couldn't be recorded. Please contact an exco member."
            );
          });
      },
      onCancel: () => {
        setStatus("idle");
      },
    });
  }

  if (loading) {
    return <p className="font-body-sm text-body-sm text-on-surface-variant">Loading dues status...</p>;
  }

  if (!duesRecord) {
    return (
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        No dues have been set for you yet this term — check back soon or contact an exco member.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-surface p-4 rounded-xl border border-outline-variant/30">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase mb-1">Owed</p>
          <p className="font-headline-sm text-headline-sm text-primary">GH₵ {Number(duesRecord.amountOwed).toFixed(2)}</p>
        </div>
        <div className="bg-surface p-4 rounded-xl border border-outline-variant/30">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase mb-1">Paid</p>
          <p className="font-headline-sm text-headline-sm text-tertiary">GH₵ {Number(duesRecord.amountPaid).toFixed(2)}</p>
        </div>
        <div className="bg-primary-container p-4 rounded-xl">
          <p className="font-label-md text-label-md text-primary-fixed-dim uppercase mb-1">Outstanding</p>
          <p className="font-headline-sm text-headline-sm text-secondary-container">GH₵ {outstanding.toFixed(2)}</p>
        </div>
      </div>

      {duesRecord.status === "PAID" ? (
        <p className="font-body-sm text-body-sm text-primary text-center py-2">
          You're fully paid up for this term. Thank you!
        </p>
      ) : (
        <form onSubmit={handlePay} className="space-y-3">
          <div>
            <label className="block font-label-md text-label-md text-on-surface mb-2 uppercase">
              Amount to Pay (GHS)
            </label>
            <input
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              placeholder={`Full balance: ${outstanding.toFixed(2)}`}
              type="number"
              min="1"
              max={outstanding}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
            />
          </div>

          {message && (
            <p className={`font-body-sm text-body-sm ${status === "success" ? "text-primary" : "text-error"}`}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={status === "processing"}
            className="w-full bg-primary text-on-primary px-6 py-3 rounded-full font-label-md text-label-md hover:bg-primary/90 transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-sm">payment</span>
            {status === "processing" ? "Processing..." : `Pay GH₵ ${(Number(payAmount) || outstanding).toFixed(2)}`}
          </button>
        </form>
      )}
    </div>
  );
}