"use client";

// Public form on /about/history/share. Text (heading, intro, thank-you) comes from page content.
import { useState } from "react";
import Link from "next/link";

const FIELDS = [
  { name: "name", label: "Your name", hint: "As you'd like it shown, e.g. “Ama Owusu, President 2019/20”.", max: 80 },
  { name: "year", label: "Year", hint: "When it happened, e.g. 2019.", max: 20 },
  { name: "title", label: "Title", hint: "A short headline for your story.", max: 120 },
  { name: "body", label: "Your story", hint: "A memory, milestone or reflection.", max: 2000, textarea: true },
];

export default function ShareStoryForm({ successMessage }) {
  const [values, setValues] = useState({ name: "", year: "", title: "", body: "", website: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [message, setMessage] = useState("");

  async function submit(e) {
    e.preventDefault();
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/history/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(body.errors || {});
        setMessage(body.error || "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("sent");
    } catch {
      setMessage("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="bg-surface-container-lowest rounded-xl p-8 text-center soft-shadow">
        <span className="material-symbols-outlined text-secondary text-[48px] mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>
          check_circle
        </span>
        <p className="font-body-lg text-body-lg text-on-surface whitespace-pre-line mb-6">{successMessage}</p>
        <Link href="/about/history" className="text-primary font-label-md text-label-md uppercase tracking-wider border-b-2 border-primary pb-1 hover:text-secondary hover:border-secondary">
          Back to Our History
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="bg-surface-container-lowest rounded-xl p-6 md:p-8 soft-shadow space-y-5">
      {FIELDS.map((f) => {
        const id = `story-${f.name}`;
        const Tag = f.textarea ? "textarea" : "input";
        return (
          <div key={f.name} className="space-y-1">
            <label htmlFor={id} className="font-label-md text-label-md text-on-surface">
              {f.label}
            </label>
            <Tag
              id={id}
              name={f.name}
              required
              maxLength={f.max}
              rows={f.textarea ? 7 : undefined}
              value={values[f.name]}
              onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
              aria-invalid={Boolean(errors[f.name])}
              aria-describedby={`${id}-hint`}
              className={`w-full rounded-lg border bg-surface px-3 py-2.5 font-body-md text-body-md focus:ring-2 focus:ring-primary/30 ${
                errors[f.name] ? "border-error" : "border-outline-variant focus:border-primary"
              }`}
            />
            <p id={`${id}-hint`} className={`text-[12px] ${errors[f.name] ? "text-error" : "text-on-surface-variant"}`}>
              {errors[f.name] || f.hint}
            </p>
          </div>
        );
      })}

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label htmlFor="story-website">Website</label>
        <input
          id="story-website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => setValues((v) => ({ ...v, website: e.target.value }))}
        />
      </div>

      {message && (
        <p role="alert" className="rounded-lg bg-error-container text-on-error-container px-4 py-3 text-body-sm">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full sm:w-auto bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider px-8 py-4 rounded-xl hover:bg-primary/90 disabled:opacity-60 inline-flex items-center justify-center gap-2"
      >
        {status === "sending" ? "Sending…" : "Send my story"}
        <span className="material-symbols-outlined text-[18px]">send</span>
      </button>
    </form>
  );
}
