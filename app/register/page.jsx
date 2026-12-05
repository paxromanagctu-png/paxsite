"use client";

import { useState } from "react";
import Link from "next/link";
import MonthPicker from "@/components/MonthPicker";

export default function Page() {
  const [form, setForm] = useState({ name: "", email: "", password: "", studentId: "", phone: "", enrolledAt: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();

    setLoading(false);

    if (!res.ok) {
      setError(data.error);
      return;
    }

    setMessage(data.message);
    setForm({ name: "", email: "", password: "", studentId: "", phone: "", enrolledAt: "" });
  };

  return (
    <div className="flex-grow flex flex-col items-center justify-center px-container-padding-mobile py-stack-lg w-full max-w-[1200px] mx-auto min-h-[70vh]">
      <div className="w-full max-w-[420px] bg-surface-container-lowest rounded-[16px] shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-outline-variant/30 relative overflow-hidden flex flex-col">
        <div className="h-1 w-full bg-secondary-container absolute top-0 left-0"></div>
        <div className="p-stack-lg flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center mb-stack-sm text-secondary-container">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
          </div>
          <h1 className="font-headline-md text-headline-md text-primary mb-1">Student Registration</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Sign up below — an exco member will review and approve your account before you can log in.
          </p>
        </div>

        <div className="px-stack-lg pb-stack-lg">
          {error && (
            <div className="mb-stack-sm p-3 bg-error-container text-on-error-container rounded-lg text-body-sm text-left">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-stack-sm p-3 bg-secondary-container text-on-secondary-container rounded-lg text-body-sm text-left">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-stack-sm">
            <div className="flex flex-col gap-base">
              <label className="font-label-md text-label-md text-primary uppercase" htmlFor="name">Full Name</label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-outline">badge</span>
                <input
                  className="w-full bg-transparent border border-outline-variant rounded-lg pl-10 pr-3 py-[12px] font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline/70"
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  required
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="flex flex-col gap-base">
              <label className="font-label-md text-label-md text-primary uppercase" htmlFor="email">Email</label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-outline">mail</span>
                <input
                  className="w-full bg-transparent border border-outline-variant rounded-lg pl-10 pr-3 py-[12px] font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline/70"
                  id="email"
                  name="email"
                  placeholder="Enter your email"
                  required
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="flex flex-col gap-base">
              <label className="font-label-md text-label-md text-primary uppercase" htmlFor="studentId">Student ID (optional)</label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-outline">school</span>
                <input
                  className="w-full bg-transparent border border-outline-variant rounded-lg pl-10 pr-3 py-[12px] font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline/70"
                  id="studentId"
                  name="studentId"
                  placeholder="e.g. 10921234"
                  type="text"
                  value={form.studentId}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="flex flex-col gap-base">
              <label className="font-label-md text-label-md text-primary uppercase" htmlFor="enrolledAt">When did you start at GCTU?</label>
              <MonthPicker
                id="enrolledAt"
                name="enrolledAt"
                required
                value={form.enrolledAt}
                onChange={(v) => setForm((f) => ({ ...f, enrolledAt: v }))}
                inputClassName="w-full bg-transparent border border-outline-variant rounded-lg py-[12px] pl-3 font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline/70"
              />
              <p className="text-[12px] text-on-surface-variant text-left">Your portal access lasts through your studies.</p>
            </div>

            <div className="flex flex-col gap-base">
              <label className="font-label-md text-label-md text-primary uppercase" htmlFor="phone">Phone number</label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-outline">call</span>
                <input
                  className="w-full bg-transparent border border-outline-variant rounded-lg pl-10 pr-3 py-[12px] font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline/70"
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="e.g. 024 000 0000"
                  required
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>
              <p className="text-[12px] text-on-surface-variant text-left">For SMS updates from the society.</p>
            </div>

            <div className="flex flex-col gap-base">
              <label className="font-label-md text-label-md text-primary uppercase" htmlFor="password">Password</label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-outline">lock</span>
                <input
                  className="w-full bg-transparent border border-outline-variant rounded-lg pl-10 pr-3 py-[12px] font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline/70"
                  id="password"
                  name="password"
                  placeholder="••••••••"
                  required
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              className="w-full bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider rounded-lg py-[14px] hover:bg-primary-container transition-colors duration-200 mt-stack-sm shadow-sm hover:shadow-md active:scale-[0.98] flex justify-center items-center gap-2 group disabled:opacity-50"
              type="submit"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Register"}
              <span className="material-symbols-outlined text-sm transition-transform duration-200 group-hover:translate-x-1">arrow_forward</span>
            </button>
          </form>
        </div>

        <div className="bg-surface-container-low py-stack-sm px-stack-lg border-t border-outline-variant/30 text-center">
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Already have an account? <Link href="/login" className="text-primary font-semibold hover:text-secondary-fixed-dim transition-colors underline underline-offset-4">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}