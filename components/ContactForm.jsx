"use client";

import { useState } from "react";

const inputClass =
  "w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-0 py-2 font-body-md text-on-surface placeholder:text-outline transition-colors";
const labelClass = "block font-label-md text-label-md uppercase text-on-surface-variant mb-2";

// `labels` comes from the Contact page's editable text. In the admin preview
// (`preview`), the form shows but never sends.
export default function ContactForm({ labels: l, preview = false }) {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  async function onSubmit(e) {
    e.preventDefault();
    if (preview) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    setError("");
    setFieldErrors({});
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFieldErrors(json.errors || {});
        setError(json.error || "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setError("We couldn't reach the server. Please check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="text-center py-stack-md space-y-stack-sm" role="status">
        <span className="material-symbols-outlined text-secondary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
          mark_email_read
        </span>
        <p className="font-body-lg text-body-lg text-on-surface">{l.success}</p>
        <button type="button" onClick={() => setStatus("idle")} className="font-label-md text-label-md text-primary underline">
          Send another message
        </button>
      </div>
    );
  }

  const fieldError = (name) =>
    fieldErrors[name] ? <p className="text-error font-body-sm text-body-sm mt-1">{fieldErrors[name]}</p> : null;

  return (
    <form className="space-y-stack-md" onSubmit={onSubmit} noValidate>
      {/* Honeypot: hidden from people, tempting to bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
        <div>
          <label className={labelClass} htmlFor="name">{l.name}</label>
          <input className={inputClass} id="name" name="name" placeholder={l.namePlaceholder} type="text" maxLength={80} required autoComplete="name" />
          {fieldError("name")}
        </div>
        <div>
          <label className={labelClass} htmlFor="email">{l.email}</label>
          <input className={inputClass} id="email" name="email" placeholder={l.emailPlaceholder} type="email" maxLength={120} required autoComplete="email" />
          {fieldError("email")}
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor="subject">{l.subject}</label>
        <input className={inputClass} id="subject" name="subject" placeholder={l.subjectPlaceholder} type="text" maxLength={120} />
        {fieldError("subject")}
      </div>
      <div>
        <label className={labelClass} htmlFor="message">{l.message}</label>
        <textarea className={`${inputClass} resize-none`} id="message" name="message" placeholder={l.messagePlaceholder} rows="4" maxLength={3000} required></textarea>
        {fieldError("message")}
      </div>
      {error && <p className="text-error font-body-sm text-body-sm" role="alert">{error}</p>}
      <button
        className="w-full md:w-auto font-label-md text-label-md uppercase tracking-wider bg-primary text-on-primary px-8 py-3 rounded-full hover:bg-primary-container transition-colors shadow-md mt-4 disabled:opacity-60"
        type="submit"
        disabled={status === "sending"}
      >
        {status === "sending" ? "Sending…" : l.button}
      </button>
    </form>
  );
}
