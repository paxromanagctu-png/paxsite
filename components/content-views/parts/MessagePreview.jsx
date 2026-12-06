"use client";

// Shows a member email exactly as sent (in a sandboxed frame) plus its SMS.
import { useEffect, useState } from "react";
import { memberMessage } from "@/lib/emailTemplates";

export const SAMPLE_VARS = { name: "Ama", amount: "50", date: "1 Sep 2027" };

export default function MessagePreview({ kind, content, id }) {
  // Read after the first render so the server and browser HTML match.
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const { email, sms } = memberMessage(kind, content, { ...SAMPLE_VARS, link: `${origin}/portal/student/payments` }, origin);
  const segments = Math.max(1, Math.ceil(sms.length / 160));
  return (
    <div id={id} className="py-8 px-4 max-w-[720px] mx-auto space-y-6 scroll-mt-24">
      <p className="text-body-sm text-on-surface-variant">Example for a student called {SAMPLE_VARS.name}. Placeholders are filled in for each student.</p>
      <section className="rounded-xl border border-outline-variant bg-surface-container-lowest overflow-hidden shadow-sm">
        <p className="px-4 py-3 border-b border-outline-variant text-body-sm text-on-surface-variant">
          <span className="font-semibold text-on-surface">Subject:</span> {email.subject}
        </p>
        <iframe title="Email" srcDoc={email.html} sandbox="" className="w-full border-0 block" style={{ height: 620 }} />
      </section>
      <section>
        <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-2">SMS</p>
        <div className="max-w-sm rounded-2xl rounded-bl-sm bg-surface-container px-4 py-3 text-body-sm whitespace-pre-wrap">{sms}</div>
        <p className="text-[12px] text-on-surface-variant mt-1">
          {sms.length} characters · {segments} SMS{segments > 1 ? " (billed per SMS)" : ""}. Sent only to students with a phone number.
        </p>
      </section>
    </div>
  );
}
