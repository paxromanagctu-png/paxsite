"use client";

import { useState } from "react";

const DEFAULT_LABELS = {
  placeholder: "Your student email address",
  button: "Subscribe",
  success: "You're subscribed! Look out for Sunday's reflection.",
};

export default function NewsletterForm({ labels: labelsProp } = {}) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setStatus("success");
      setMessage(labels.success);
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err.message || "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="max-w-md mx-auto relative z-10">
      <form className="flex flex-col sm:flex-row gap-4" onSubmit={handleSubmit}>
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary/50">
            <span className="material-symbols-outlined text-xl">mail</span>
          </div>
          <input
            className="w-full pl-10 pr-4 py-3 bg-surface-container-lowest border-b-2 border-primary/20 focus:border-secondary focus:ring-0 rounded-t-lg font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant/50 transition-colors"
            placeholder={labels.placeholder}
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={status === "loading"}
          />
        </div>
        <button
          className="bg-secondary hover:bg-secondary/90 text-on-secondary px-6 py-3 rounded-lg font-label-md text-label-md transition-colors whitespace-nowrap shadow-sm disabled:opacity-60"
          type="submit"
          disabled={status === "loading"}
        >
          {status === "loading" ? "Subscribing..." : labels.button}
        </button>
      </form>

      {message && (
        <p
          className={`mt-3 font-body-sm text-body-sm ${
            status === "success" ? "text-on-primary-container" : "text-error"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}