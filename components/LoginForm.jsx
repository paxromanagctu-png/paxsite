"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { browserSupportsWebAuthn, startAuthentication } from "@simplewebauthn/browser";

// `endedMessage` is set when the user was sent here because their membership ended.
export default function LoginForm({ endedMessage = "" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(endedMessage);
  // Two-step sign-in: after a correct password, ask for the authenticator code.
  const [needsCode, setNeedsCode] = useState(false);
  const [code, setCode] = useState("");
  const [useRecovery, setUseRecovery] = useState(false);
  // The account also has a passkey (and this browser can use one).
  const [canPasskey, setCanPasskey] = useState(false);
  const [passkeyBusy, setPasskeyBusy] = useState(false);

  // Clear the closed session so the portal can't be reopened from this browser.
  useEffect(() => {
    if (endedMessage) signOut({ redirect: false });
  }, [endedMessage]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    await finish(await signIn("credentials", { email, password, ...(needsCode && { code }), redirect: false }));
  };

  const finish = async (result) => {
    if (result?.error?.startsWith("TWO_STEP_CODE_NEEDED")) {
      setNeedsCode(true);
      setCanPasskey(result.error.endsWith(":passkey") && browserSupportsWebAuthn());
      setLoading(false);
      return;
    }
    if (result?.error) {
      setError(result.error);
      setCode("");
      setLoading(false);
      return;
    }

    const sessionRes = await fetch("/api/auth/session");
    const session = await sessionRes.json();

    router.push(session?.user?.role === "ADMIN" ? "/portal/admin" : "/portal/student");
  };

  // The browser shows its own window: this device's passkey (Face ID, fingerprint,
  // Windows Hello) or "use a phone", which shows a QR code to scan.
  const usePasskey = async () => {
    setError("");
    setPasskeyBusy(true);
    try {
      const res = await fetch("/api/passkeys/sign-in", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Passkeys aren't available right now. Type your code instead.");
      const host = window.location.hostname;
      if (host !== data.rpID && !host.endsWith(`.${data.rpID}`)) {
        throw new Error(`Passkeys only work on ${data.rpID}. Type the code from your authenticator app instead.`);
      }
      const answer = await startAuthentication({ optionsJSON: data.options });
      setLoading(true);
      await finish(await signIn("credentials", { email, password, passkey: JSON.stringify(answer), redirect: false }));
    } catch (err) {
      // Closing the browser's window isn't an error worth shouting about.
      if (err?.name === "NotAllowedError" || err?.name === "AbortError") setError("No passkey was used. Try again, or type your code below.");
      else setError(err?.message || "That passkey didn't work. Type your code instead.");
    } finally {
      setPasskeyBusy(false);
    }
  };

  return (
    <>
      <div className="flex-grow flex flex-col items-center justify-center px-container-padding-mobile py-stack-lg relative z-10 w-full max-w-[1200px] mx-auto">
        <div className="w-full flex justify-start md:absolute md:top-stack-md md:left-container-padding-desktop mb-stack-lg md:mb-0">
          <Link href="/" className="group flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors duration-200">
            <span className="material-symbols-outlined text-lg transition-transform duration-200 group-hover:-translate-x-1" data-icon="arrow_back">arrow_back</span>
            <span className="font-body-sm text-body-sm">Back to main site</span>
          </Link>
        </div>
        <div className="w-full max-w-[420px] bg-surface-container-lowest rounded-[16px] shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-outline-variant/30 relative overflow-hidden flex flex-col">
          <div className="h-1 w-full bg-secondary-container absolute top-0 left-0"></div>
          <div className="p-stack-lg flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center mb-stack-sm text-secondary-container">
              <span className="material-symbols-outlined text-2xl" data-icon="school" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
            </div>
            <h1 className="font-headline-md text-headline-md text-primary mb-1">Pax Romana GCTU</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Member Portal Login</p>
          </div>
          <div className="px-stack-lg pb-stack-lg">
            {error && (
              <div className="mb-stack-sm p-3 bg-error-container text-on-error-container rounded-lg text-body-sm text-left">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="flex flex-col gap-stack-sm">
              <div className="flex flex-col gap-base">
                <label className="font-label-md text-label-md text-primary uppercase" htmlFor="email">Email</label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-outline" data-icon="person">person</span>
                  <input
                    className="w-full bg-transparent border border-outline-variant rounded-lg pl-10 pr-3 py-[12px] font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline/70"
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-base">
                <div className="flex justify-between items-center w-full">
                  <label className="font-label-md text-label-md text-primary uppercase" htmlFor="password">Password</label>
                  <Link href="/forgot-password" className="font-body-sm text-body-sm text-primary hover:text-secondary-fixed-dim transition-colors">Forgot?</Link>
                </div>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-outline" data-icon="lock">lock</span>
                  <input
                    className="w-full bg-transparent border border-outline-variant rounded-lg pl-10 pr-3 py-[12px] font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline/70"
                    id="password"
                    name="password"
                    placeholder="••••••••"
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
              {needsCode && canPasskey && (
                <div className="flex flex-col gap-base p-3 rounded-lg bg-surface-container-low border border-outline-variant/40">
                  <button
                    type="button"
                    onClick={usePasskey}
                    disabled={passkeyBusy || loading}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg py-[12px] bg-secondary-container text-on-secondary-container font-label-md text-label-md hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[20px]">passkey</span>
                    {passkeyBusy ? "Waiting for your passkey…" : "Use a passkey"}
                  </button>
                  <p className="font-body-sm text-body-sm text-on-surface-variant text-left">
                    Face ID, fingerprint or Windows Hello on this device, or scan a QR code with your phone. Or type your code below.
                  </p>
                </div>
              )}
              {needsCode && (
                <div className="flex flex-col gap-base p-3 rounded-lg bg-surface-container-low border border-outline-variant/40">
                  <label className="font-label-md text-label-md text-primary uppercase" htmlFor="code">
                    {useRecovery ? "Recovery code" : "Code from your authenticator app"}
                  </label>
                  <p className="font-body-sm text-body-sm text-on-surface-variant text-left">
                    {useRecovery
                      ? "Enter one of the recovery codes you saved when you turned on two-step sign-in. Each works once."
                      : "This account uses two-step sign-in. Open your authenticator app and enter the 6-digit code for Pax Romana GCTU."}
                  </p>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline">{useRecovery ? "key" : "phonelink_lock"}</span>
                    <input
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-3 py-[12px] font-body-md text-body-md text-on-surface tracking-widest focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                      id="code"
                      name="code"
                      required
                      autoFocus
                      autoComplete="one-time-code"
                      inputMode={useRecovery ? "text" : "numeric"}
                      maxLength={useRecovery ? 9 : 6}
                      placeholder={useRecovery ? "XXXX-XXXX" : "123456"}
                      value={code}
                      onChange={(e) => setCode(useRecovery ? e.target.value.toUpperCase() : e.target.value.replace(/\D/g, ""))}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUseRecovery((r) => !r);
                      setCode("");
                    }}
                    className="self-start font-body-sm text-body-sm text-primary underline underline-offset-4"
                  >
                    {useRecovery ? "Use the code from my app instead" : "Lost your phone? Use a recovery code"}
                  </button>
                </div>
              )}
              <button
                className="w-full bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider rounded-lg py-[14px] hover:bg-primary-container transition-colors duration-200 mt-stack-sm shadow-sm hover:shadow-md active:scale-[0.98] flex justify-center items-center gap-2 group disabled:opacity-50"
                type="submit"
                disabled={loading}
              >
                {loading ? "Logging in..." : needsCode ? "Verify and log in" : "Log In"}
                <span className="material-symbols-outlined text-sm transition-transform duration-200 group-hover:translate-x-1" data-icon="login">login</span>
              </button>
            </form>
          </div>
          <div className="bg-surface-container-low py-stack-sm px-stack-lg border-t border-outline-variant/30 text-center">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              New student? <Link href="/register" className="text-primary font-semibold hover:text-secondary-fixed-dim transition-colors underline underline-offset-4">Register here</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}