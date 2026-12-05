"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MonthPicker from "@/components/MonthPicker";

// Lets a student who registered before enrollment dates were collected add theirs (once).
export default function EnrollmentForm({ preview = false }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (preview) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/student/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enrolledAt: value }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Couldn't save. Please try again.");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="flex flex-wrap items-start gap-2">
      <MonthPicker
        required
        value={value}
        onChange={setValue}
        ariaLabel="Month and year you enrolled"
        className="w-64 max-w-full"
        inputClassName="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 font-body-md text-body-md"
      />
      <button type="submit" disabled={busy || !value} className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md disabled:opacity-50">
        {busy ? "Saving…" : "Save"}
      </button>
      {error && <p className="w-full text-error text-body-sm">{error}</p>}
    </form>
  );
}
