"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Page() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    const sessionRes = await fetch("/api/auth/session");
    const session = await sessionRes.json();

    router.push(session?.user?.role === "ADMIN" ? "/portal/admin" : "/portal/student");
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
              <button
                className="w-full bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider rounded-lg py-[14px] hover:bg-primary-container transition-colors duration-200 mt-stack-sm shadow-sm hover:shadow-md active:scale-[0.98] flex justify-center items-center gap-2 group disabled:opacity-50"
                type="submit"
                disabled={loading}
              >
                {loading ? "Logging in..." : "Log In"}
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