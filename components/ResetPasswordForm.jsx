"use client";

import { useState } from "react";
import Link from "next/link";
import { authInput, authButton } from "@/components/AuthCard";
import { PASSWORD_MIN } from "@/lib/passwords";

export default function ResetPasswordForm({ token }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [state, setState] = useState({ status: "idle", message: "" });

  async function submit(e) {
    e.preventDefault();
    if (password !== confirm) return setState({ status: "error", message: "The two passwords don't match." });
    setState({ status: "busy", message: "" });
    const res = await fetch("/api/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setState(res?.ok ? { status: "done", message: "" } : { status: "error", message: data?.error || "Something went wrong. Please try again." });
  }

  if (state.status === "done") {
    return (
      <div className="text-center space-y-4">
        <p className="p-4 rounded-lg bg-secondary/10 text-on-surface font-body-sm text-body-sm">Your password has been changed. You can now sign in with it.</p>
        <Link href="/login" className={authButton}>
          Sign in
        </Link>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-stack-sm">
      {state.status === "error" && (
        <p className="p-3 bg-error-container text-on-error-container rounded-lg text-body-sm" role="alert">
          {state.message}{" "}
          {/expired|used/.test(state.message) && (
            <Link href="/forgot-password" className="underline font-semibold">
              Get a new link
            </Link>
          )}
        </p>
      )}
      {[
        ["password", "New password", password, setPassword],
        ["confirm", "Type it again", confirm, setConfirm],
      ].map(([id, label, value, set]) => (
        <div key={id} className="flex flex-col gap-base">
          <label className="font-label-md text-label-md text-primary uppercase" htmlFor={id}>
            {label}
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline">lock</span>
            <input id={id} type={show ? "text" : "password"} required minLength={PASSWORD_MIN} autoComplete="new-password" className={authInput} value={value} onChange={(e) => set(e.target.value)} />
          </div>
        </div>
      ))}
      <label className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="accent-primary" /> Show passwords
      </label>
      <p className="font-body-sm text-body-sm text-on-surface-variant">At least {PASSWORD_MIN} characters. Avoid your name or email.</p>
      <button type="submit" disabled={state.status === "busy"} className={authButton}>
        {state.status === "busy" ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
