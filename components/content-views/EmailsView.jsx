"use client";

// Preview of every automatic email (Content Management → Emails), exactly as sent.
// Sections have id={`email-${kind}`}, matching each group's anchor in lib/content/definitions/emails.js.
import { useEffect, useState } from "react";
import { EMAIL_KINDS } from "@/lib/content/definitions/emails";
import { systemEmail, duesStanding } from "@/lib/emailTemplates";

const SAMPLE = {
  name: "Ama",
  amount: "50.00",
  reference: "T123456789",
  date: "5 December 2026",
  minutes: "60",
  subject: "Joining the choir",
  email: "ama.new@example.com",
  inviter: "Kwame Mensah",
  days: "7",
  change: "turned on",
};

function EmailCard({ kind, content, origin }) {
  const vars = kind === "duesReceipt" ? { ...SAMPLE, standing: duesStanding(content, { paidThroughLabel: "March 2027", balance: 0, gift: 0 }) } : SAMPLE;
  const mail = systemEmail(kind, content, vars, {
    siteUrl: origin,
    buttonUrl: kind === "passwordReset" ? `${origin}/reset-password?token=example` : kind === "adminInvite" ? `${origin}/admin-invite?token=example` : undefined,
    unsubscribe: kind === "newsletterWelcome" ? `${origin}/unsubscribe` : undefined,
  });
  return (
    <section id={`email-${kind}`} className="scroll-mt-6">
      <h2 className="font-headline-sm text-headline-sm text-primary">{EMAIL_KINDS[kind].label}</h2>
      <p className="text-body-sm text-on-surface-variant mb-2">Sent to {EMAIL_KINDS[kind].to}.</p>
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest overflow-hidden shadow-sm">
        <p className="px-4 py-3 border-b border-outline-variant text-body-sm text-on-surface-variant">
          <span className="font-semibold text-on-surface">Subject:</span> {mail.subject}
        </p>
        <iframe title={EMAIL_KINDS[kind].label} srcDoc={mail.html} sandbox="" className="w-full border-0 block" style={{ height: 560 }} />
      </div>
    </section>
  );
}

export default function EmailsView({ content: c }) {
  // Read after the first render so the server and browser HTML match.
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  return (
    <div className="py-8 px-4 max-w-[720px] mx-auto space-y-10">
      <p className="text-body-sm text-on-surface-variant">Examples for a member called {SAMPLE.name}. Placeholders are filled in for each person.</p>
      {Object.keys(EMAIL_KINDS).map((kind) => (
        <EmailCard key={kind} kind={kind} content={c} origin={origin} />
      ))}

      <section id="email-common" className="scroll-mt-6 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-body-sm">
        <p className="font-semibold text-on-surface mb-1">Footer on every email</p>
        <p className="text-on-surface-variant whitespace-pre-line">{c["emails.common.footer"]}</p>
        <p className="text-on-surface-variant mt-2">
          Subscribers also see: <span className="underline">{c["emails.common.unsubscribe"]}</span>
        </p>
      </section>

      <section id="email-unsubscribe" className="scroll-mt-6">
        <h2 className="font-headline-sm text-headline-sm text-primary mb-2">Unsubscribe page</h2>
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-6 text-center space-y-3">
          <p className="font-headline-sm text-headline-sm text-primary">{c["emails.unsubscribe.heading"]}</p>
          <p className="text-body-md text-on-surface-variant">{c["emails.unsubscribe.body"]}</p>
          <span className="inline-block px-6 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md">{c["emails.unsubscribe.button"]}</span>
          <p className="text-body-sm text-on-surface-variant pt-3 border-t border-outline-variant">
            Afterwards: {c["emails.unsubscribe.done"]}
            <br />
            Broken link: {c["emails.unsubscribe.invalid"]}
          </p>
        </div>
      </section>
    </div>
  );
}
