"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { PASSWORD_MIN } from "@/lib/passwords";
import { browserSupportsWebAuthn, startRegistration } from "@simplewebauthn/browser";

const input =
  "w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2.5 font-body-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none";
const label = "block font-label-md text-label-md text-on-surface-variant mb-1";
const card = "bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow";
const fmt = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const initials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

function Notice({ state }) {
  if (!state?.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`p-3 rounded-lg text-body-sm ${state.ok ? "bg-secondary/10 text-on-surface" : "bg-error-container text-on-error-container"}`}>
      {state.message}
    </p>
  );
}

function ConfirmRemove({ admin, onCancel, onDone }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  async function remove() {
    setBusy(true);
    const res = await fetch(`/api/admin/admins/${admin.id}`, { method: "DELETE" }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setBusy(false);
    if (!res?.ok) return setError(data?.error || "Couldn't remove their access. Please try again.");
    onDone();
  }

  return (
    <div className="dialog-backdrop fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div role="dialog" aria-modal="true" aria-label="Remove admin access" className="bg-surface rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <h3 className="font-headline-sm text-headline-sm text-primary">Remove {admin.name}&rsquo;s admin access?</h3>
        <p className="font-body-md text-body-md text-on-surface-variant">
          They&rsquo;ll be signed out of the admin portal straight away. Their account stays as a member account, and everything they did stays in the
          Activity Log. You can invite them again at any time.
        </p>
        {error && <Notice state={{ ok: false, message: error }} />}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-full border border-outline-variant font-label-md text-label-md">
            Keep access
          </button>
          <button type="button" disabled={busy} onClick={remove} className="px-4 py-2 rounded-full bg-error text-on-error font-label-md text-label-md disabled:opacity-50">
            {busy ? "Removing…" : "Remove access"}
          </button>
        </div>
      </div>
    </div>
  );
}

function InviteForm({ onSent }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setState(null);
    const res = await fetch("/api/admin/admins/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setBusy(false);
    if (res?.ok) {
      setState({ ok: true, message: data.message });
      setName("");
      setEmail("");
    } else setState({ ok: false, message: data?.error || "Couldn't send the invitation. Please try again." });
    onSent();
  }

  return (
    <section className={`${card} p-stack-md space-y-4`}>
      <div>
        <h2 className="font-headline-sm text-headline-sm text-primary">Invite an admin</h2>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          They&rsquo;ll get an email with a link to set up their admin account. The link works for 7 days. If they already have a member account, it
          becomes an admin account.
        </p>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className={label} htmlFor="invite-name">
            Their name
          </label>
          <input id="invite-name" className={input} required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kwame Mensah" />
        </div>
        <div>
          <label className={label} htmlFor="invite-email">
            Their email
          </label>
          <input
            id="invite-email"
            type="email"
            className={input}
            required
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </div>
        <Notice state={state} />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[20px]">send</span>
          {busy ? "Sending…" : "Send invitation"}
        </button>
      </form>
    </section>
  );
}

function PasswordForm() {
  const { update: updateSession } = useSession();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState(null);

  async function submit(e) {
    e.preventDefault();
    if (next !== confirm) return setState({ ok: false, message: "The new password and its confirmation don't match." });
    setBusy(true);
    setState(null);
    const res = await fetch("/api/student/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: current, newPassword: next }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (res?.ok) {
      // Keep this device signed in; other devices are signed out.
      await updateSession?.({ passwordChanged: true });
      setCurrent("");
      setNext("");
      setConfirm("");
      setState({ ok: true, message: "Your password has been changed. Any other devices you were signed in on have been signed out." });
    } else setState({ ok: false, message: data?.message || "Couldn't change your password. Please try again." });
    setBusy(false);
  }

  const fields = [
    ["pw-current", "Current password", current, setCurrent, "current-password"],
    ["pw-new", "New password", next, setNext, "new-password"],
    ["pw-confirm", "Type the new password again", confirm, setConfirm, "new-password"],
  ];

  return (
    <section className={`${card} p-stack-md space-y-4`}>
      <div>
        <h2 className="font-headline-sm text-headline-sm text-primary">Your password</h2>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          At least {PASSWORD_MIN} characters, not built from your name or email. Changing it signs you out everywhere else.
        </p>
      </div>
      <form onSubmit={submit} className="space-y-3">
        {fields.map(([id, text, value, set, autoComplete]) => (
          <div key={id}>
            <label className={label} htmlFor={id}>
              {text}
            </label>
            <input
              id={id}
              type={show ? "text" : "password"}
              className={input}
              required
              minLength={id === "pw-current" ? 1 : PASSWORD_MIN}
              autoComplete={autoComplete}
              value={value}
              onChange={(e) => set(e.target.value)}
            />
          </div>
        ))}
        <label className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="accent-primary" /> Show passwords
        </label>
        <Notice state={state} />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-primary text-primary rounded-full font-label-md text-label-md disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[20px]">key</span>
          {busy ? "Saving…" : "Change password"}
        </button>
      </form>
    </section>
  );
}

// Passkeys: an optional faster second step (Face ID, fingerprint, Windows Hello,
// or a phone scanned from a QR code). The typed code always keeps working.
function PasskeysPanel() {
  const [info, setInfo] = useState(null); // { passkeys, rpID, max }
  const [adding, setAdding] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(null);
  const [state, setState] = useState(null);
  const [supported, setSupported] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch("/api/account/passkeys").catch(() => null);
    if (res?.ok) setInfo(await res.json());
  }, []);
  useEffect(() => {
    setSupported(browserSupportsWebAuthn());
    load();
  }, [load]);

  if (!info) return null;
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const rightSite = host === info.rpID || host.endsWith(`.${info.rpID}`);

  async function add(e) {
    e.preventDefault();
    setBusy(true);
    setState(null);
    try {
      const res = await fetch("/api/account/passkeys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "options", password }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      const response = await startRegistration({ optionsJSON: data.options });
      const saved = await fetch("/api/account/passkeys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "save", response }) });
      const result = await saved.json().catch(() => ({}));
      if (!saved.ok) throw new Error(result.error || "That passkey couldn't be saved.");
      setAdding(false);
      setPassword("");
      setState({ ok: true, message: `Passkey added (${result.passkey.name}). Next time, choose "Use a passkey" after your password.` });
      load();
    } catch (err) {
      if (err?.name === "InvalidStateError") setState({ ok: false, message: "This device already has a passkey for your account." });
      else if (err?.name === "NotAllowedError" || err?.name === "AbortError") setState({ ok: false, message: "No passkey was made. You can try again." });
      else setState({ ok: false, message: err?.message || "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    setBusy(true);
    setState(null);
    const res = await fetch(`/api/account/passkeys?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => null);
    setBusy(false);
    setConfirming(null);
    if (!res?.ok) return setState({ ok: false, message: "Couldn't remove it. Please try again." });
    setState({ ok: true, message: "Passkey removed. Your code from the app still works." });
    load();
  }

  return (
    <div className="pt-4 mt-2 border-t border-surface-variant space-y-3">
      <div>
        <h3 className="font-label-md text-label-md text-primary flex items-center gap-2">
          <span className="material-symbols-outlined text-[20px]">passkey</span> Passkeys <span className="text-on-surface-variant font-normal">(optional)</span>
        </h3>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Instead of typing the code, confirm with Face ID, a fingerprint or Windows Hello on this device, or by scanning a QR code with your phone.
          Typing the code always works too, so you&rsquo;re never stuck.
        </p>
      </div>

      {info.passkeys.length > 0 && (
        <ul className="divide-y divide-surface-variant rounded-lg border border-surface-variant">
          {info.passkeys.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="font-body-md text-body-md text-on-surface truncate">{p.name}</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Added {fmt(p.createdAt)} · {p.lastUsedAt ? `last used ${fmt(p.lastUsedAt)}` : "not used yet"}
                  {p.backedUp ? " · synced" : ""}
                </p>
              </div>
              {confirming === p.id ? (
                <div className="flex gap-2 shrink-0">
                  <button type="button" onClick={() => setConfirming(null)} className="px-3 py-1.5 rounded-full border border-outline-variant font-label-md text-label-md">
                    Keep
                  </button>
                  <button type="button" disabled={busy} onClick={() => remove(p.id)} className="px-3 py-1.5 rounded-full bg-error text-on-error font-label-md text-label-md disabled:opacity-50">
                    Remove
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirming(p.id)} className="shrink-0 px-3 py-1.5 rounded-full border border-outline-variant text-error font-label-md text-label-md">
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <Notice state={state} />

      {!supported ? (
        <p className="font-body-sm text-body-sm text-on-surface-variant">This browser can&rsquo;t make passkeys. Keep using the code from your app.</p>
      ) : !rightSite ? (
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Passkeys work on <strong>{info.rpID}</strong>. Open the site there to add one.
        </p>
      ) : adding ? (
        <form onSubmit={add} className="space-y-3">
          <div>
            <label className={label} htmlFor="pk-password">
              Your password
            </label>
            <input id="pk-password" type="password" autoComplete="current-password" className={input} required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Your browser will then ask where to save it: this device, or your phone (it shows a QR code to scan).
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => { setAdding(false); setPassword(""); setState(null); }} className="px-4 py-2 rounded-full border border-outline-variant font-label-md text-label-md">
              Cancel
            </button>
            <button type="submit" disabled={busy} className="px-5 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md disabled:opacity-50">
              {busy ? "Waiting for your device…" : "Continue"}
            </button>
          </div>
        </form>
      ) : (
        info.passkeys.length < info.max && (
          <button type="button" onClick={() => { setAdding(true); setState(null); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary text-primary font-label-md text-label-md">
            <span className="material-symbols-outlined text-[18px]">add</span> Add a passkey
          </button>
        )
      )}
    </div>
  );
}

function TwoFactorCard() {
  const { update: updateSession } = useSession();
  const [status, setStatus] = useState(null);
  const [mode, setMode] = useState("idle"); // idle | start | scan | codes | disable | recovery
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [setup, setSetup] = useState(null); // { qr, secret }
  const [codes, setCodes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/account/two-factor").catch(() => null);
    if (res?.ok) setStatus(await res.json());
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const reset = (next = "idle") => {
    setMode(next);
    setPassword("");
    setCode("");
    setState(null);
  };

  async function call(payload) {
    setBusy(true);
    setState(null);
    const res = await fetch("/api/account/two-factor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setBusy(false);
    if (!res?.ok) {
      setState({ ok: false, message: data?.error || "Something went wrong. Please try again." });
      return null;
    }
    return data;
  }

  async function submit(e) {
    e.preventDefault();
    if (mode === "start") {
      const data = await call({ action: "start", password });
      if (data) {
        setSetup(data);
        reset("scan");
      }
    } else if (mode === "scan") {
      const data = await call({ action: "confirm", code });
      if (data) {
        await updateSession?.({ twoFactor: true }); // keep this device signed in
        setCodes(data.codes);
        setSetup(null);
        reset("codes");
        load();
      }
    } else if (mode === "disable") {
      const data = await call({ action: "disable", password, code });
      if (data) {
        reset();
        setState({ ok: true, message: "Two-step sign-in is off." });
        load();
      }
    } else if (mode === "recovery") {
      const data = await call({ action: "recovery", password, code });
      if (data) {
        setCodes(data.codes);
        reset("codes");
        load();
      }
    }
  }

  function downloadCodes() {
    const text = `Pax Romana GCTU: two-step sign-in recovery codes\nEach code works once. Keep them somewhere safe, away from your phone.\n\n${codes.join("\n")}\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "pax-romana-recovery-codes.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const on = status?.enabled;
  const passwordField = (
    <div>
      <label className={label} htmlFor="tf-password">
        Your password
      </label>
      <input id="tf-password" type="password" autoComplete="current-password" className={input} required value={password} onChange={(e) => setPassword(e.target.value)} />
    </div>
  );
  const codeField = (text) => (
    <div>
      <label className={label} htmlFor="tf-code">
        {text}
      </label>
      <input
        id="tf-code"
        className={`${input} tracking-widest`}
        required
        autoComplete="one-time-code"
        maxLength={9}
        placeholder="123456"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
      />
    </div>
  );

  return (
    <section className={`${card} p-stack-md space-y-4`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-primary">Two-step sign-in</h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            After your password, sign-in also asks for a code from an authenticator app on your phone (on iPhone, the built-in Passwords app; on Android, Google
            Authenticator). Someone who learns your password still can&rsquo;t get in. Once it&rsquo;s on, you can also add passkeys.
          </p>
        </div>
        {status && (
          <span className={`shrink-0 px-2.5 py-1 rounded-full text-[12px] font-label-md ${on ? "bg-secondary/10 text-secondary" : "bg-error/10 text-error"}`}>{on ? "On" : "Off"}</span>
        )}
      </div>

      {mode === "codes" && codes ? (
        <div className="space-y-3">
          <p className="font-body-sm text-body-sm text-on-surface">
            <strong>Save these recovery codes now.</strong> If you lose your phone, each one lets you sign in once. They won&rsquo;t be shown again.
          </p>
          <ul className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-surface-container-low font-mono text-body-md text-center">
            {codes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={downloadCodes} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary text-primary font-label-md text-label-md">
              <span className="material-symbols-outlined text-[18px]">download</span> Download
            </button>
            <button
              type="button"
              onClick={() => {
                setCodes(null);
                reset();
              }}
              className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md"
            >
              I&rsquo;ve saved them
            </button>
          </div>
        </div>
      ) : mode === "idle" ? (
        <>
          {on && (
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              On since {fmt(status.enabledAt)} · {status.recoveryLeft} recovery code{status.recoveryLeft === 1 ? "" : "s"} left
            </p>
          )}
          <Notice state={state} />
          {status && !status.ready && <Notice state={{ ok: false, message: "The server needs TWO_FACTOR_KEY set before two-step sign-in can be used." }} />}
          <div className="flex flex-wrap gap-2">
            {!on ? (
              <button
                type="button"
                disabled={!status?.ready}
                onClick={() => reset("start")}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[20px]">phonelink_lock</span> Turn on
              </button>
            ) : (
              <>
                <button type="button" onClick={() => reset("recovery")} className="px-4 py-2 rounded-full border border-primary text-primary font-label-md text-label-md">
                  New recovery codes
                </button>
                <button type="button" onClick={() => reset("disable")} className="px-4 py-2 rounded-full border border-outline-variant text-error font-label-md text-label-md">
                  Turn off
                </button>
              </>
            )}
          </div>
          {on && <PasskeysPanel />}
        </>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          {mode === "start" && (
            <>
              <p className="font-body-sm text-body-sm text-on-surface-variant">First, confirm it&rsquo;s you.</p>
              {passwordField}
            </>
          )}
          {mode === "scan" && setup && (
            <>
              <ol className="list-decimal pl-5 space-y-1 font-body-sm text-body-sm text-on-surface">
                <li>
                  <strong>iPhone:</strong> point the Camera at this code and tap &ldquo;Add verification code in Passwords&rdquo;. <strong>Android:</strong> install
                  Google Authenticator, tap + and scan it.
                </li>
                <li>Type the 6-digit code the app shows.</li>
              </ol>
              <div className="flex justify-center">
                {/* The QR code is drawn on our server from the setup link; it holds no outside content. */}
                <div className="w-48 h-48 bg-white p-2 rounded-lg border border-surface-variant [&_svg]:w-full [&_svg]:h-full" dangerouslySetInnerHTML={{ __html: setup.qr }} />
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant text-center">
                Can&rsquo;t scan? Enter this key in the app:
                <br />
                <span className="font-mono text-on-surface select-all">{setup.secret}</span>
              </p>
              {codeField("Code from the app")}
            </>
          )}
          {(mode === "disable" || mode === "recovery") && (
            <>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {mode === "disable"
                  ? "Turning it off makes your account easier to break into, and removes your passkeys. Confirm with your password and a code."
                  : "Your old recovery codes will stop working. Confirm with your password and a code."}
              </p>
              {passwordField}
              {codeField("Code from your app (or a recovery code)")}
            </>
          )}
          <Notice state={state} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => { setSetup(null); reset(); }} className="px-4 py-2 rounded-full border border-outline-variant font-label-md text-label-md">
              Cancel
            </button>
            <button type="submit" disabled={busy} className={`px-5 py-2 rounded-full font-label-md text-label-md disabled:opacity-50 ${mode === "disable" ? "bg-error text-on-error" : "bg-primary text-on-primary"}`}>
              {busy ? "Checking…" : mode === "start" ? "Continue" : mode === "scan" ? "Turn on" : mode === "disable" ? "Turn off" : "Make new codes"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default function Page() {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [removing, setRemoving] = useState(null);
  const [inviteState, setInviteState] = useState(null);
  const [teamState, setTeamState] = useState(null);
  const [busyInvite, setBusyInvite] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/admins").catch(() => null);
    if (!res?.ok) return setLoadError("Couldn't load the admin team. Please reload the page.");
    setData(await res.json());
    setLoadError("");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function resetTwoFactor(admin) {
    if (!window.confirm(`Turn off two-step sign-in for ${admin.name}? Do this only if they've lost their phone and their recovery codes. They'll be signed out and should turn it on again.`)) return;
    const res = await fetch(`/api/admin/admins/${admin.id}/two-factor`, { method: "DELETE" }).catch(() => null);
    const body = await res?.json().catch(() => ({}));
    setTeamState(res?.ok ? { ok: true, message: `Two-step sign-in is off for ${admin.name}.` } : { ok: false, message: body?.error || "Couldn't reset it." });
    load();
  }

  async function resend(invite) {
    setBusyInvite(invite.id);
    const res = await fetch("/api/admin/admins/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: invite.name, email: invite.email }),
    }).catch(() => null);
    const body = await res?.json().catch(() => ({}));
    setInviteState(res?.ok ? { ok: true, message: `A new link was sent to ${invite.email}.` } : { ok: false, message: body?.error || "Couldn't resend it." });
    setBusyInvite("");
    load();
  }

  async function cancel(invite) {
    setBusyInvite(invite.id);
    const res = await fetch(`/api/admin/admins/invite/${invite.id}`, { method: "DELETE" }).catch(() => null);
    setInviteState(res?.ok ? { ok: true, message: `The invitation for ${invite.email} was cancelled.` } : { ok: false, message: "Couldn't cancel it." });
    setBusyInvite("");
    load();
  }

  return (
    <div className="flex-1 min-w-0 md:ml-64 bg-background min-h-screen px-container-padding-mobile md:px-container-padding-desktop">
      <div className="max-w-[1100px] mx-auto py-stack-lg space-y-stack-md">
        <header>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">Admins &amp; Password</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
            Who can use the admin portal, invitations for new executives, and your own password.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-gutter items-start">
          <div className="lg:col-span-3 space-y-gutter">
            <section className={`${card} overflow-hidden`}>
              <div className="p-stack-md pb-3">
                <h2 className="font-headline-sm text-headline-sm text-primary">Admin team</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Everyone here can manage members, dues, announcements and the website.</p>
              </div>
              {teamState && (
                <div className="px-stack-md pb-3">
                  <Notice state={teamState} />
                </div>
              )}
              {loadError ? (
                <p className="px-stack-md pb-stack-md text-error">{loadError}</p>
              ) : !data ? (
                <p className="px-stack-md pb-stack-md text-on-surface-variant">Loading…</p>
              ) : (
                <ul className="divide-y divide-surface-variant">
                  {data.admins.map((a) => (
                    <li key={a.id} className="px-stack-md py-3 flex items-center gap-3">
                      <span className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-label-md text-label-md shrink-0">
                        {initials(a.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-body-md text-body-md text-on-surface font-semibold truncate">
                          {a.name}
                          {a.id === data.me && <span className="ml-2 px-2 py-0.5 rounded-full bg-secondary/10 text-secondary text-[12px] font-normal">You</span>}
                        </p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                          {a.email} ·{" "}
                          <span className={a.twoFactorEnabledAt ? "text-secondary" : "text-error"}>{a.twoFactorEnabledAt ? "two-step on" : "two-step off"}</span>
                        </p>
                      </div>
                      {a.id !== data.me && a.twoFactorEnabledAt && (
                        <button
                          type="button"
                          onClick={() => resetTwoFactor(a)}
                          title="For when they've lost their phone and their recovery codes"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-outline-variant text-on-surface-variant font-label-md text-label-md hover:bg-surface-container"
                        >
                          <span className="material-symbols-outlined text-[18px]">lock_reset</span>
                          <span className="hidden sm:inline">Reset 2-step</span>
                        </button>
                      )}
                      {a.id !== data.me && data.admins.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setRemoving(a)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-outline-variant text-error font-label-md text-label-md hover:bg-error/5"
                        >
                          <span className="material-symbols-outlined text-[18px]">person_remove</span>
                          <span className="hidden sm:inline">Remove</span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {data?.invites?.length > 0 && (
              <section className={`${card} overflow-hidden`}>
                <div className="p-stack-md pb-3">
                  <h2 className="font-headline-sm text-headline-sm text-primary">Waiting to accept</h2>
                </div>
                {inviteState && (
                  <div className="px-stack-md pb-3">
                    <Notice state={inviteState} />
                  </div>
                )}
                <ul className="divide-y divide-surface-variant">
                  {data.invites.map((i) => (
                    <li key={i.id} className="px-stack-md py-3 flex flex-wrap items-center gap-3">
                      <span className="w-10 h-10 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[20px]">mail</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-body-md text-body-md text-on-surface font-semibold truncate">{i.name}</p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                          {i.email} ·{" "}
                          {i.expired ? <span className="text-error">link expired</span> : `link works until ${fmt(i.expiresAt)}`}
                          {i.invitedBy?.name && ` · invited by ${i.invitedBy.name}`}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busyInvite === i.id}
                          onClick={() => resend(i)}
                          className="px-3 py-1.5 rounded-full border border-primary text-primary font-label-md text-label-md disabled:opacity-50"
                        >
                          Resend
                        </button>
                        <button
                          type="button"
                          disabled={busyInvite === i.id}
                          onClick={() => cancel(i)}
                          className="px-3 py-1.5 rounded-full border border-outline-variant text-on-surface-variant font-label-md text-label-md disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <div className="lg:col-span-2 space-y-gutter">
            <TwoFactorCard />
            <PasswordForm />
            <InviteForm onSent={load} />
          </div>
        </div>
      </div>

      {removing && (
        <ConfirmRemove
          admin={removing}
          onCancel={() => setRemoving(null)}
          onDone={() => {
            setRemoving(null);
            load();
          }}
        />
      )}
    </div>
  );
}
