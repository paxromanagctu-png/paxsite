"use client";

import { useState } from "react";
import Link from "next/link";
import { authInput, authButton } from "@/components/AuthCard";
import { PASSWORD_MIN } from "@/lib/passwords";

// Accepting an admin invitation. `hasAccount`: the invited email already has a
// member account, so they confirm with their current password instead of choosing one.
export default function AdminInviteForm({ token, name: invitedName, hasAccount }) {
  const [name, setName] = useState(invitedName);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [state, setState] = useState({ status: "idle", message: "" });

  async function submit(e) {
    e.preventDefault();
    if (!hasAccount && password !== confirm) return setState({ status: "error", message: "The two passwords don't match." });
    setState({ status: "busy", message: "" });
    const payload = hasAccount ? { token, currentPassword: password } : { token, name, password };
    const res = await fetch("/api/admin-invite", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setState(res?.ok ? { status: "done", message: "" } : { status: "error", message: data?.error || "Something went wrong. Please try again." });
  }

  if (state.status === "done") {
    return (
      <div className="text-center space-y-4">
        <p className="p-4 rounded-lg bg-secondary/10 text-on-surface font-body-sm text-body-sm">
          Welcome to the team! Your admin account is ready. Sign in to open the admin portal.
        </p>
        <Link href="/login" className={authButton}>
          Sign in
        </Link>
      </div>
    );
  }

  const passwordFields = hasAccount
    ? [["password", "Your current password", password, setPassword, "current-password"]]
    : [
        ["password", "Choose a password", password, setPassword, "new-password"],
        ["confirm", "Type it again", confirm, setConfirm, "new-password"],
      ];

  return (
    <form onSubmit={submit} className="flex flex-col gap-stack-sm">
      {state.status === "error" && (
        <p className="p-3 bg-error-container text-on-error-container rounded-lg text-body-sm" role="alert">
          {state.message}
        </p>
      )}
      {hasAccount ? (
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          This email already has a member account. Enter the password you sign in with, and that account becomes an admin account.
        </p>
      ) : (
        <div className="flex flex-col gap-base">
          <label className="font-label-md text-label-md text-primary uppercase" htmlFor="name">
            Your full name
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline">person</span>
            <input id="name" required minLength={2} maxLength={80} autoComplete="name" className={authInput} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        </div>
      )}
      {passwordFields.map(([id, label, value, set, autoComplete]) => (
        <div key={id} className="flex flex-col gap-base">
          <label className="font-label-md text-label-md text-primary uppercase" htmlFor={id}>
            {label}
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline">lock</span>
            <input
              id={id}
              type={show ? "text" : "password"}
              required
              minLength={hasAccount ? 1 : PASSWORD_MIN}
              autoComplete={autoComplete}
              className={authInput}
              value={value}
              onChange={(e) => set(e.target.value)}
            />
          </div>
        </div>
      ))}
      <label className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="accent-primary" /> Show password{hasAccount ? "" : "s"}
      </label>
      {!hasAccount && <p className="font-body-sm text-body-sm text-on-surface-variant">At least {PASSWORD_MIN} characters. Avoid your name or email.</p>}
      <button type="submit" disabled={state.status === "busy"} className={authButton}>
        {state.status === "busy" ? "Setting up…" : hasAccount ? "Make my account an admin" : "Create my admin account"}
      </button>
    </form>
  );
}
