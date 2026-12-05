"use client";

import { useState } from "react";

export default function UnsubscribeForm({ s, t, content: c }) {
  const [state, setState] = useState("idle"); // idle | busy | done | invalid
  if (state === "done" || state === "invalid") {
    return <p className="font-body-lg text-body-lg text-on-surface-variant">{c[state === "done" ? "emails.unsubscribe.done" : "emails.unsubscribe.invalid"]}</p>;
  }
  return (
    <>
      <p className="font-body-lg text-body-lg text-on-surface-variant mb-stack-md">{c["emails.unsubscribe.body"]}</p>
      <button
        type="button"
        disabled={state === "busy"}
        onClick={async () => {
          setState("busy");
          const res = await fetch("/api/newsletter/unsubscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ s, t }) }).catch(() => null);
          setState(res?.ok ? "done" : "invalid");
        }}
        className="px-6 py-3 bg-primary text-on-primary rounded-full font-label-md text-label-md disabled:opacity-60"
      >
        {c["emails.unsubscribe.button"]}
      </button>
    </>
  );
}
