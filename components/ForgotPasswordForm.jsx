"use client";

import { useState } from "react";
import { authInput, authButton } from "@/components/AuthCard";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ status: "idle", message: "" });

  async function submit(e) {
    e.preventDefault();
    setState({ status: "busy", message: "" });
    const res = await fetch("/api/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (res?.ok) setState({ status: "sent", message: data.message });
    else setState({ status: "error", message: data?.error || "Something went wrong. Please try again." });
  }

  if (state.status === "sent") {
    return (
      <p className="p-4 rounded-lg bg-secondary/10 text-on-surface font-body-sm text-body-sm flex gap-2" role="status">
        <span className="material-symbols-outlined text-secondary">mark_email_read</span>
        {state.message}
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-stack-sm">
      {state.status === "error" && (
        <p className="p-3 bg-error-container text-on-error-container rounded-lg text-body-sm" role="alert">
          {state.message}
        </p>
      )}
      <label className="font-label-md text-label-md text-primary uppercase" htmlFor="email">
        Email
      </label>
      <div className="relative flex items-center">
        <span className="material-symbols-outlined absolute left-3 text-outline">mail</span>
        <input id="email" type="email" required autoComplete="email" className={authInput} placeholder="The email you registered with" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <button type="submit" disabled={state.status === "busy"} className={`${authButton} mt-stack-sm`}>
        {state.status === "busy" ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}
