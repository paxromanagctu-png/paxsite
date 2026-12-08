"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { announcementEmail, EMAIL_DESIGNS } from "@/lib/emailTemplates";
import NewsletterSubscribers from "@/components/NewsletterSubscribers";
import { AUDIENCE, estimateSmsSegments, groupLabel, groupsFor, MAX_EXTRA, parseExtras, PEOPLE, smsLink, smsMessage, websiteAudience } from "@/lib/smsUtils";
import { leave } from "@/lib/leave";

// A new message. It is stored as an announcement: `body` is the one text, used for the
// email and the SMS alike (an SMS starts with the title).
const emptyForm = {
  title: "",
  body: "",
  links: [], // { url, label }, up to MAX_LINKS
  category: "", // chosen when it goes on the public website
  audience: "PUBLIC",
  emailDesign: "classic",
};

// How a public announcement is labelled on the website (its filter on the Announcements page).
const CATEGORIES = { EVENT: "Events", RETREAT: "Retreats", MEETING: "Meetings", GENERAL: "General" };

// How a message goes out: email, SMS, or both from the same text.
const CHANNELS = {
  EMAIL: { label: "Email", icon: "mail", email: true, sms: false },
  SMS: { label: "SMS", icon: "sms", email: false, sms: true },
  BOTH: { label: "Both", icon: "forward_to_inbox", email: true, sms: true },
};

// A tiny drawing of each email design, for the picker.
function DesignThumb({ design }) {
  const bar = (cls) => <div className={`h-1 rounded-full ${cls}`} />;
  if (design === "spotlight")
    return (
      <div className="h-14 rounded-md overflow-hidden bg-white border border-outline-variant">
        <div className="bg-primary h-8 p-1.5 space-y-1">{bar("bg-secondary-fixed-dim w-4")}{bar("bg-white w-10")}</div>
        <div className="h-0.5 bg-secondary-fixed-dim" />
        <div className="p-1.5 space-y-1">{bar("bg-outline-variant w-12")}</div>
      </div>
    );
  if (design === "letter")
    return (
      <div className="h-14 rounded-md bg-white border border-outline-variant border-t-2 border-t-primary p-1.5 space-y-1">
        <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded-full bg-primary" />{bar("bg-primary w-8")}</div>
        <div className="h-px bg-secondary-fixed-dim" />
        {bar("bg-primary/70 w-10")}
        {bar("bg-outline-variant w-12")}
      </div>
    );
  if (design === "minimal")
    return (
      <div className="h-14 rounded-md bg-white border border-outline-variant p-1.5 space-y-1.5">
        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-sm bg-primary" />{bar("bg-on-surface w-6")}</div>
        {bar("bg-on-surface/70 w-10")}
        {bar("bg-outline-variant w-12")}
      </div>
    );
  return (
    <div className="h-14 rounded-md bg-surface-container p-1">
      <div className="h-full rounded bg-white overflow-hidden">
        <div className="bg-primary h-4 flex items-center justify-center"><div className="w-2 h-2 rounded-sm bg-secondary-fixed-dim" /></div>
        <div className="p-1.5 space-y-1">{bar("bg-primary/70 w-8")}{bar("bg-outline-variant w-11")}</div>
      </div>
    </div>
  );
}

// Where an announcement shows on the website (shown on its card). Set from the "Goes to"
// choice: Public puts it on the public website (websiteAudience in lib/smsUtils.js).
const AUDIENCES = {
  PUBLIC: { label: "Public + Students" },
  PUBLIC_ONLY: { label: "Public only" },
  STUDENTS: { label: "Students only" },
};

// "Email to students + exco + 2 added", "SMS to 3 added people".
function scheduledWho(job) {
  const email = job.channel === "EMAIL";
  const groups = groupLabel(groupsFor(email ? job.emailTo : job.smsTo, email ? "email" : "sms"));
  const n = job.extra?.length || 0;
  const who = [groups, n && `${n} added${groups ? "" : n === 1 ? " person" : " people"}`].filter(Boolean).join(" + ");
  return `${email ? "Email" : "SMS"}${who ? ` to ${who}` : ""}`;
}

// What the admin typed, as a web address ("forms.gle/x" -> "https://forms.gle/x").
const withScheme = (u) => {
  const v = (u || "").trim();
  return v && !/^https?:\/\//i.test(v) ? `https://${v}` : v;
};
const MAX_LINKS = 3; // keep in step with lib/announcementInput.js

const fmtWhen = (d) =>
  new Date(d).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function Page() {
  // useSearchParams needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <AnnouncementsAdmin />
    </Suspense>
  );
}

function AnnouncementsAdmin() {
  const router = useRouter();
  const tab = useSearchParams().get("tab") === "subscribers" ? "subscribers" : "announcements";
  const [subscriberCount, setSubscriberCount] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [emailText, setEmailText] = useState(null);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState(null);
  const [composing, setComposing] = useState(false);
  const [sendMessage, setSendMessage] = useState({});
  const [listError, setListError] = useState("");
  const [sending, setSending] = useState(null); // the announcement whose Send window is open

  async function fetchAnnouncements() {
    try {
      const res = await fetch("/api/admin/announcements");
      const data = await res.json();
      setAnnouncements(data.announcements || []);
      if (data.emailText) setEmailText(data.emailText);
      if (typeof data.subscriberCount === "number") setSubscriberCount(data.subscriberCount);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchBalance() {
    setBalance((b) => (b ? { ...b, refreshing: true } : b));
    try {
      const res = await fetch("/api/admin/sms-balance");
      const data = await res.json();
      setBalance(data);
    } catch (err) {
      console.error(err);
      setBalance((b) => ({ ...(b || {}), refreshing: false, checkFailed: true }));
    }
  }

  useEffect(() => {
    fetchAnnouncements();
    fetchBalance();
  }, []);

  const stats = {
    published: announcements.filter((a) => a.status === "PUBLISHED").length,
    drafts: announcements.filter((a) => a.status === "DRAFT").length,
    thisWeek: announcements.filter((a) => Date.now() - new Date(a.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000).length,
  };

  async function cancelScheduled(a, job) {
    if (!confirm(`Cancel the ${job.channel === "EMAIL" ? "email" : "SMS"} set for ${fmtWhen(job.sendAt)}?`)) return;
    // Optimistic: the scheduled row disappears at once; the refresh brings it back if the cancel failed.
    const gone = leave(job.id, () => setAnnouncements((list) => list.map((x) => (x.id === a.id ? { ...x, scheduled: (x.scheduled || []).filter((j) => j.id !== job.id) } : x))));
    setSendMessage((prev) => ({ ...prev, [a.id]: "Scheduled send cancelled." }));
    const res = await fetch(`/api/admin/announcements/${a.id}/scheduled/${job.id}`, { method: "DELETE" }).catch(() => null);
    await gone;
    if (!res?.ok) {
      const data = await res?.json().catch(() => ({}));
      setSendMessage((prev) => ({ ...prev, [a.id]: data?.error || "Couldn't cancel it. Please try again." }));
    }
    fetchAnnouncements();
  }

  const previewHtml = (a) =>
    emailText
      ? announcementEmail({
          title: a.title || "Announcement title",
          body: a.body || "Announcement body will appear here...",
          text: emailText,
          design: a.emailDesign,
          category: a.category,
          links: (a.links || []).filter((l) => l.url?.trim()).map((l) => ({ ...l, url: withScheme(l.url) })),
          siteUrl: typeof window !== "undefined" ? window.location.origin : "",
        }).html
      : "";

  async function handleDelete(id) {
    if (!confirm("Delete this announcement? This also removes its send history.")) return;
    setListError("");
    const gone = leave(id, () => setAnnouncements((list) => list.filter((a) => a.id !== id))); // optimistic
    const res = await fetch(`/api/admin/announcements/${id}`, { method: "DELETE" }).catch(() => null);
    await gone;
    if (!res?.ok) setListError("Couldn't delete that announcement. Please try again.");
    fetchAnnouncements(); // restores it if the delete failed
  }

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      {listError && (
        <p className="mb-stack-md text-error font-body-sm text-body-sm" role="alert">{listError}</p>
      )}
      {balance?.isLow && (
        <div className="mb-stack-md p-4 rounded-lg bg-error-container text-on-error-container flex items-center gap-3">
          <span className="material-symbols-outlined">warning</span>
          <p className="text-body-sm">SMS balance is low: {balance.balance} credit{balance.balance === 1 ? "" : "s"} left (one per person per text). Top up the Arkesel account before sending more messages.</p>
        </div>
      )}

      {composing ? (
        <Composer
          balance={balance}
          emailPreview={previewHtml}
          onRefreshBalance={fetchBalance}
          onClose={() => setComposing(false)}
          onDone={(id, message) => {
            setComposing(false);
            if (tab !== "announcements") router.replace("?", { scroll: false });
            if (id && message) setSendMessage((prev) => ({ ...prev, [id]: message }));
            fetchAnnouncements();
            fetchBalance();
          }}
        />
      ) : (
      <>
      <div className="mb-stack-lg flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-1">Announcements</h2>
          <p className="text-body-md text-on-surface-variant">Write a message and send it by email, SMS or both, now or later. Use <strong>Send…</strong> to send an earlier one again.</p>
          <SmsCredits balance={balance} onRefresh={fetchBalance} />
        </div>
        <button
          onClick={() => {
            if (tab !== "announcements") router.replace("?", { scroll: false });
            setComposing(true);
          }}
          className="bg-primary text-on-primary px-6 py-2.5 rounded-lg font-label-md hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          New Announcement
        </button>
      </div>

      <div role="tablist" aria-label="Announcements sections" className="flex gap-1 border-b border-outline-variant mb-stack-lg">
        {[
          { id: "announcements", label: "Announcements", icon: "campaign" },
          { id: "subscribers", label: `Newsletter subscribers${subscriberCount != null ? ` (${subscriberCount})` : ""}`, icon: "forward_to_inbox" },
        ].map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => router.replace(t.id === "subscribers" ? "?tab=subscribers" : "?", { scroll: false })}
            className={`flex items-center gap-2 px-4 py-2.5 -mb-px border-b-2 font-label-md text-label-md transition-colors ${
              tab === t.id ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-primary"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "subscribers" ? (
        <NewsletterSubscribers onCount={setSubscriberCount} />
      ) : (
      <>
      <div className="grid grid-cols-3 gap-4 mb-stack-lg">
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-surface-variant soft-shadow text-center">
          <p className="font-headline-md text-headline-md text-primary">{stats.published}</p>
          <p className="text-label-md text-on-surface-variant uppercase">Published</p>
        </div>
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-surface-variant soft-shadow text-center">
          <p className="font-headline-md text-headline-md text-primary">{stats.drafts}</p>
          <p className="text-label-md text-on-surface-variant uppercase">Drafts</p>
        </div>
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-surface-variant soft-shadow text-center">
          <p className="font-headline-md text-headline-md text-primary">{stats.thisWeek}</p>
          <p className="text-label-md text-on-surface-variant uppercase">This Week</p>
        </div>
      </div>


      <div className="space-y-4">
        {loading ? (
          <p className="text-on-surface-variant">Loading...</p>
        ) : announcements.length === 0 ? (
          <p className="text-on-surface-variant">No announcements yet.</p>
        ) : (
          announcements.map((a) => (
            <div key={a.id} data-leave={a.id} className="bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow p-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <span
                      className={`px-2 py-0.5 rounded-full text-[10px] uppercase ${a.status === "PUBLISHED" ? "bg-secondary-fixed/20 text-on-secondary-fixed-variant" : "bg-surface-variant text-on-surface-variant"}`}
                    >
                      {a.status}
                    </span>
                    {a.isUrgent && <span className="px-2 py-0.5 rounded-full text-[10px] uppercase bg-error-container text-on-error-container">Urgent</span>}
                    {a.audience !== "STUDENTS" && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] uppercase bg-secondary-fixed/20 text-on-secondary-fixed-variant">{CATEGORIES[a.category]}</span>
                    )}
                    <span className="text-label-md text-on-surface-variant">{AUDIENCES[a.audience]?.label || a.audience}</span>
                    {a.links?.map((l) => (
                      <a
                        key={l.id}
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-label-md text-secondary hover:underline inline-flex items-center gap-0.5"
                        title={l.url}
                      >
                        <span className="material-symbols-outlined text-[16px]">link</span>
                        {l.label || "Link"} · {l.clicks} tap{l.clicks === 1 ? "" : "s"}
                      </a>
                    ))}
                  </div>
                  <h4 className="font-headline-sm text-headline-sm text-primary">{a.title}</h4>
                  <p className="text-body-sm text-on-surface-variant mt-1">{a.body}</p>
                  <p className="text-label-md text-on-surface-variant mt-2">
                    By {a.author?.name || "Unknown"} · {new Date(a.createdAt).toLocaleDateString()}
                  </p>

                  {a.messageLogs?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {a.messageLogs.map((log) => (
                        <span key={log.id} className="text-label-md text-on-surface-variant bg-surface-container-low px-2 py-1 rounded">
                          {log.channel === "EMAIL" ? "📧" : "📱"} {log.successCount}/{log.recipientCount} · {new Date(log.sentAt).toLocaleDateString()}
                        </span>
                      ))}
                    </div>
                  )}

                  {a.scheduled?.length > 0 && (
                    <ul className="mt-3 space-y-1">
                      {a.scheduled.map((job) => (
                        <li key={job.id} data-leave={job.id} className="flex flex-wrap items-center gap-x-2 text-label-md text-on-surface-variant">
                          <span className="material-symbols-outlined text-[18px]">{job.status === "FAILED" ? "error" : job.status === "SENT" ? "check_circle" : "schedule_send"}</span>
                          <span className={job.status === "FAILED" ? "text-error" : ""}>
                            {scheduledWho(job)}
                            {job.status === "PENDING" || job.status === "SENDING" ? ` · ${job.status === "SENDING" ? "sending now" : fmtWhen(job.sendAt)}` : ` · ${job.status === "SENT" ? "sent" : "failed"}: ${job.result || ""}`}
                          </span>
                          {job.status === "PENDING" && (
                            <button type="button" onClick={() => cancelScheduled(a, job)} className="text-error hover:underline">
                              Cancel
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {sendMessage[a.id] && <p className="text-body-sm text-primary mt-2">{sendMessage[a.id]}</p>}
                </div>

                <div className="flex md:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => setSending(a)}
                    className="px-4 py-2 bg-primary text-on-primary rounded-lg text-label-md inline-flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[18px]">send</span>
                    Send…
                  </button>
                  <button onClick={() => handleDelete(a.id)} className="px-4 py-2 text-error text-label-md hover:underline">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      </>
      )}

      </>
      )}

      {sending && (
        <SendDialog
          announcement={sending}
          balance={balance}
          emailPreview={previewHtml}
          onClose={() => setSending(null)}
          onDone={(message) => {
            setSendMessage((prev) => ({ ...prev, [sending.id]: message }));
            setSending(null);
            fetchAnnouncements();
            fetchBalance();
          }}
        />
      )}

    </div>
  );
}

/** Email, SMS, or both: a row of three buttons. */
function ChannelPicker({ value, onChange, name }) {
  return (
    <div role="radiogroup" aria-label="Send by" className="grid grid-cols-3 gap-1 rounded-xl bg-surface-container-low p-1">
      {Object.entries(CHANNELS).map(([key, c]) => (
        <label
          key={key}
          className={`cursor-pointer rounded-lg px-2 py-2 text-center font-label-md text-label-md inline-flex items-center justify-center gap-1.5 transition-colors ${
            value === key ? "bg-primary text-on-primary shadow-sm" : "text-on-surface-variant hover:text-primary"
          }`}
        >
          <input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} className="sr-only" />
          <span className="material-symbols-outlined text-[18px]">{c.icon}</span>
          {c.label}
        </label>
      ))}
    </div>
  );
}

/**
 * Who it goes to: Students, Exco, Newsletter, Public (any mix) and All. Chips, with how
 * many people each reaches. Newsletter is left out for SMS only (no phone numbers);
 * Public only where the message is being posted (not when sending an earlier one again).
 */
function AudiencePicker({ value, onChange, counts, showPublic, showNewsletter }) {
  const keys = Object.keys(AUDIENCE).filter((k) => (k !== "PUBLIC" || showPublic) && (k !== "NEWSLETTER" || showNewsletter));
  const all = keys.every((k) => value.includes(k));
  const toggle = (k) => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k]);
  const chip = (on) => `cursor-pointer rounded-full border px-3 py-1.5 text-label-md ${on ? "border-primary bg-primary text-on-primary" : "border-outline-variant"}`;
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Goes to">
      {keys.map((k) => (
        <label key={k} className={chip(value.includes(k))} title={AUDIENCE[k].hint}>
          <input type="checkbox" checked={value.includes(k)} onChange={() => toggle(k)} className="sr-only" />
          {AUDIENCE[k].label}
          {counts?.[k] != null && ` (${counts[k]})`}
        </label>
      ))}
      <label className={chip(all)}>
        <input type="checkbox" checked={all} onChange={() => onChange(all ? [] : [...new Set([...value, ...keys])])} className="sr-only" />
        All
      </label>
    </div>
  );
}

/**
 * Who gets it: the groups (AudiencePicker), then people outside the platform (typed
 * addresses and numbers, for this send only). Shared by the composer and Send….
 */
function useRecipients() {
  const [to, setTo] = useState(["STUDENTS", "EXCO", "NEWSLETTER", "PUBLIC"]);
  const [extraEmails, setExtraEmails] = useState("");
  const [extraPhones, setExtraPhones] = useState("");
  return { to, setTo, extraEmails, setExtraEmails, extraPhones, setExtraPhones };
}

function Recipients({ r, email, sms, balance, name, showPublic = true, children }) {
  const emails = parseExtras(r.extraEmails, "email");
  const phones = parseExtras(r.extraPhones, "phone");
  const emailGroups = groupsFor(r.to, "email");
  const smsGroups = groupsFor(r.to, "sms");
  const onlyAdded = (email && !emailGroups.length) || (sms && !smsGroups.length);
  const hasExtras = Boolean(r.extraEmails.trim() || r.extraPhones.trim());
  const count = (groups, kind) => (balance?.counts ? groups.reduce((n, g) => n + (balance.counts[kind][g] || 0), 0) : null);
  const nEmail = count(emailGroups, "email");
  const nSms = count(smsGroups, "sms");
  const note = (p, noun) =>
    p.invalid.length ? (
      <span className="text-error">Can't read: {p.invalid.join(", ")}</span>
    ) : p.valid.length ? (
      `${p.valid.length} ${noun}${p.valid.length === 1 ? "" : "s"}${p.valid.length > MAX_EXTRA ? ` (at most ${MAX_EXTRA})` : ""}`
    ) : null;
  const summary = [
    email && `Email: ${emailGroups.length ? `${groupLabel(emailGroups)}${nEmail != null ? ` (${nEmail})` : ""}` : "only people you add"}`,
    sms && `SMS: ${smsGroups.length ? `${groupLabel(smsGroups)}${nSms != null ? ` (${nSms} with a phone)` : ""}` : "only people you add"}`,
    showPublic && (r.to.includes("PUBLIC") ? "on the public website" : "not on the public website"),
  ].filter(Boolean);
  return (
    <>
      <div>
        <span className={labelCls}>Goes to</span>
        <AudiencePicker
          value={r.to}
          onChange={r.setTo}
          counts={balance?.counts ? (email ? balance.counts.email : balance.counts.sms) : null}
          showPublic={showPublic}
          showNewsletter={email}
        />
        <p className="text-[12px] text-on-surface-variant mt-1.5">
          {summary.join(" · ")}.{sms && email && r.to.includes("NEWSLETTER") && " Newsletter subscribers get the email only."}
        </p>
      </div>
      {children}
      <details className="group rounded-lg border border-outline-variant" open={onlyAdded || hasExtras || undefined}>
        <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-body-sm">
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">person_add</span>
            <span>
              <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">People outside the platform</span>
              {!onlyAdded && <span className="text-on-surface-variant"> (optional)</span>}
            </span>
          </span>
          <span className="material-symbols-outlined text-[18px] text-primary transition-transform group-open:rotate-180">expand_more</span>
        </summary>
        <div className="px-3 pb-3 space-y-3">
          <p className="text-[12px] text-on-surface-variant">For this send only: guests, parents, the chaplain, other societies. They aren't saved anywhere else.</p>
          {email && (
            <div>
              <label htmlFor={`${name}-extra-emails`} className="block text-label-md text-on-surface mb-1">Email addresses</label>
              <textarea
                id={`${name}-extra-emails`}
                rows={2}
                className={inputCls}
                placeholder="name@example.com, another@example.com"
                value={r.extraEmails}
                onChange={(e) => r.setExtraEmails(e.target.value)}
              />
              <p className="text-[12px] text-on-surface-variant mt-1">{note(emails, "address") || "Separate with commas, spaces or new lines."}</p>
            </div>
          )}
          {sms && (
            <div>
              <label htmlFor={`${name}-extra-phones`} className="block text-label-md text-on-surface mb-1">Phone numbers</label>
              <textarea
                id={`${name}-extra-phones`}
                rows={2}
                className={inputCls}
                placeholder={"024 123 4567, +233 20 765 4321"}
                value={r.extraPhones}
                onChange={(e) => r.setExtraPhones(e.target.value)}
              />
              <p className="text-[12px] text-on-surface-variant mt-1">{note(phones, "number") || "Ghana numbers. Separate with commas or new lines."}</p>
            </div>
          )}
        </div>
      </details>
    </>
  );
}

/** What the server needs to know about who gets it, plus a problem to show (or null). */
function recipientsPayload(r, email, sms) {
  const emails = parseExtras(r.extraEmails, "email");
  const phones = parseExtras(r.extraPhones, "phone");
  const problem =
    (email && emails.invalid.length && `Check these email addresses: ${emails.invalid.join(", ")}`) ||
    (sms && phones.invalid.length && `Check these phone numbers: ${phones.invalid.join(", ")}`) ||
    (email && !groupsFor(r.to, "email").length && !emails.valid.length && "Choose who gets the email, or add email addresses.") ||
    (sms && !groupsFor(r.to, "sms").length && !phones.valid.length && "Choose Students or Exco for the SMS, or add phone numbers.") ||
    ((emails.valid.length > MAX_EXTRA || phones.valid.length > MAX_EXTRA) && `Add at most ${MAX_EXTRA} people of each kind per send.`) ||
    null;
  return {
    problem,
    body: { to: r.to.filter((g) => PEOPLE.includes(g)), extraEmails: email ? emails.valid : [], extraPhones: sms ? phones.valid : [] },
    phones: phones.valid.length,
    emails: emails.valid.length,
  };
}

/** How many texts a send makes, and whether the credits cover it. */
function smsCost({ sms, later, balance, to, extraPhones, segments }) {
  const inGroups = balance?.counts ? groupsFor(to, "sms").reduce((n, g) => n + (balance.counts.sms[g] || 0), 0) : null;
  const people = inGroups != null ? inGroups + extraPhones : null;
  const needed = people != null ? people * segments : null;
  const short = sms && !later && needed != null && balance?.balance != null && balance.balance < needed;
  return { people, needed, short };
}

function WhenPicker({ later, setLater, at, setAt, name }) {
  return (
    <fieldset className="space-y-2">
      <legend className={labelCls}>When</legend>
      <div className="flex gap-2">
        {[
          [false, "Now"],
          [true, "Later"],
        ].map(([value, label]) => (
          <label
            key={label}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-label-md ${later === value ? "border-primary bg-primary text-on-primary" : "border-outline-variant"}`}
          >
            <input type="radio" name={name} checked={later === value} onChange={() => setLater(value)} className="sr-only" />
            {label}
          </label>
        ))}
      </div>
      {later && (
        <>
          <label className="sr-only" htmlFor={`${name}-at`}>
            Date and time
          </label>
          <input
            id={`${name}-at`}
            type="datetime-local"
            className={inputCls}
            value={at}
            onChange={(e) => setAt(e.target.value)}
            required
          />
          <p className="text-[12px] text-on-surface-variant">
            Goes out within about 15–30 minutes of this time. You can cancel it until then. SMS credits are checked when it goes out.
          </p>
        </>
      )}
    </fieldset>
  );
}

// The next full hour, as a datetime-local value in the admin's own time.
function nextHour() {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

const labelCls = "block font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-1.5";
const inputCls = "w-full bg-surface-container-low border border-outline-variant rounded-lg px-3 py-2";
const cardCls = "bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow p-5 md:p-6";

/**
 * Write a new message (left) and see it as it will arrive (right). Choose email, SMS or
 * both: both uses the one text for each. It is saved as an announcement, sent (or
 * scheduled), then published on the website for its audience.
 */
function Composer({ balance, emailPreview, onRefreshBalance, onClose, onDone }) {
  const [channel, setChannel] = useState("EMAIL");
  const [form, setForm] = useState(emptyForm);
  const r = useRecipients();
  const [later, setLater] = useState(false);
  const [at, setAt] = useState(nextHour);
  const [draftId, setDraftId] = useState(null); // set once saved, so a retry doesn't make a copy
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  const { email, sms } = CHANNELS[channel];
  // Short links get their codes when the message is saved; "xxxxx" stands in until then (same length).
  const links = form.links.filter((l) => l.url.trim()).map((l) => ({ url: withScheme(l.url), label: l.label.trim(), code: "xxxxx" }));
  const text = smsMessage({ ...form, links });
  const shortened = sms && links.some((l) => smsLink(l.url, l.code) !== l.url);
  const setLink = (i, k, v) => setForm({ ...form, links: form.links.map((l, j) => (j === i ? { ...l, [k]: v } : l)) });
  const segments = estimateSmsSegments(text);
  const who = recipientsPayload(r, email, sms);
  const { people, needed, short } = smsCost({ sms, later, balance, to: r.to, extraPhones: who.phones, segments });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  function leave() {
    if ((form.title || form.body) && !draftId && !confirm("Leave without saving this message?")) return;
    onClose();
  }

  async function save(status) {
    const res = await fetch(draftId ? `/api/admin/announcements/${draftId}` : "/api/admin/announcements", {
      method: draftId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        audience: websiteAudience(r.to),
        category: form.category || "GENERAL",
        links: form.links.filter((l) => l.url.trim()).map((l) => ({ url: l.url.trim(), label: l.label.trim() })),
        smsBody: null,
        status,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) throw new Error(data.error || "Couldn't save the message.");
    setDraftId(data.announcement.id);
    return data.announcement;
  }

  async function run(kind) {
    setError("");
    if (!form.title.trim() || !form.body.trim()) {
      setError("Write a title and a message first.");
      return;
    }
    if (kind !== "draft" && r.to.includes("PUBLIC") && !form.category) {
      setError("Choose how it shows on the website: Events, Retreats, Meetings or General.");
      return;
    }
    if (kind === "send" && who.problem) {
      setError(who.problem);
      return;
    }
    setBusy(kind);
    let saved = null;
    try {
      if (kind === "draft") {
        saved = await save("DRAFT");
        return onDone(saved.id, "Saved as a draft.");
      }
      if (kind === "publish") {
        saved = await save("PUBLISHED");
        return onDone(saved.id, "Published on the website. Not sent by email or SMS.");
      }
      // Send: keep it a draft until the send is accepted, so a refused send publishes nothing.
      saved = await save("DRAFT");
      const res = await fetch(`/api/admin/announcements/${saved.id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, sms, ...who.body, sendAt: later ? new Date(at).toISOString() : undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) throw new Error(data.error || "Sending failed.");
      await save("PUBLISHED");
      const what = [email && "email", sms && "SMS"].filter(Boolean).join(" and ");
      onDone(
        saved.id,
        data.scheduled
          ? `Scheduled for ${fmtWhen(data.scheduled[0].sendAt)}: ${what}.`
          : [
              data.log && `Emailed ${data.log.successCount}/${data.log.recipientCount}.`,
              data.smsLog && `Texted ${data.smsLog.successCount}/${data.smsLog.recipientCount}.`,
              data.arkeselError && `SMS problem: ${data.arkeselError}`,
            ]
              .filter(Boolean)
              .join(" "),
      );
    } catch (err) {
      setError(saved ? `${err.message} Your message is saved as a draft.` : err.message);
      setBusy(null);
    }
  }

  const messageLabel = channel === "EMAIL" ? "Email message" : channel === "SMS" ? "Text message" : "Message (email and SMS)";

  return (
    <div>
      <button type="button" onClick={leave} className="mb-3 inline-flex items-center gap-1 text-label-md text-on-surface-variant hover:text-primary">
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        Announcements
      </button>
      <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-md">New message</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Write */}
        <section aria-labelledby="write-heading" className={`${cardCls} space-y-5`}>
          <h3 id="write-heading" className="font-headline-sm text-headline-sm text-primary">Write</h3>

          <div>
            <span className={labelCls}>Send by</span>
            <ChannelPicker value={channel} onChange={setChannel} name="channel" />
          </div>

          <div>
            <label htmlFor="msg-title" className={labelCls}>Title</label>
            <input id="msg-title" className={inputCls} maxLength={200} value={form.title} onChange={set("title")} />
            {sms && <p className="text-[12px] text-on-surface-variant mt-1">The SMS starts with the title in capitals, ending with “:”.</p>}
          </div>

          <div>
            <label htmlFor="msg-body" className={labelCls}>{messageLabel}</label>
            <textarea
              id="msg-body"
              className={inputCls}
              rows={channel === "SMS" ? 5 : 10}
              value={form.body}
              onChange={set("body")}
              placeholder={channel === "SMS" ? "Keep it short: about 160 characters is one SMS." : ""}
            />
            {sms && (
              <p className={`text-[12px] mt-1 ${segments > 3 ? "text-error" : "text-on-surface-variant"}`}>
                {text.length} characters with the title · {segments} SMS each
                {segments > 3 && ". That's long for a text: shorten it or send by email."}
              </p>
            )}
          </div>

          <fieldset>
            <legend className={labelCls}>
              Links <span className="normal-case tracking-normal font-normal">(optional, up to {MAX_LINKS})</span>
            </legend>
            {form.links.length > 0 && (
              <div className="space-y-2 mb-2">
                {form.links.map((l, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      aria-label={`Link ${i + 1}: label`}
                      className={`${inputCls} !w-32 shrink-0`}
                      placeholder="Label"
                      maxLength={40}
                      value={l.label}
                      onChange={(e) => setLink(i, "label", e.target.value)}
                    />
                    <input
                      aria-label={`Link ${i + 1}: web address`}
                      type="text"
                      inputMode="url"
                      autoComplete="off"
                      spellCheck={false}
                      autoFocus={!l.url && !l.label}
                      className={inputCls}
                      placeholder="https://forms.gle/… a flyer, a map, a video"
                      value={l.url}
                      onChange={(e) => setLink(i, "url", e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, links: form.links.filter((_, j) => j !== i) })}
                      className="shrink-0 px-2 text-on-surface-variant hover:text-error"
                      aria-label={`Remove link ${i + 1}`}
                    >
                      <span className="material-symbols-outlined text-[20px]">close</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
            {form.links.length < MAX_LINKS && (
              <button
                type="button"
                onClick={() => setForm({ ...form, links: [...form.links, { url: "", label: "" }] })}
                disabled={form.links.length > 0 && !form.links[form.links.length - 1].url.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-primary text-primary px-4 py-2 font-label-md text-label-md hover:bg-primary/5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[18px]">add_link</span>
                {form.links.length ? "Add another link" : "Add a link"}
              </button>
            )}
            {form.links.length > 0 && (
              <p className="text-[12px] text-on-surface-variant mt-2">
                The label is optional, e.g. "Register" or "Flyer".{" "}
                {[sms && "Each link goes on its own line at the end of the SMS", email && (links.length > 1 ? "listed in the email" : "the email's button"), "shown on the website"]
                  .filter(Boolean)
                  .join("; ")}
                .{shortened && " Long links are shortened in the SMS to the site's own short link, which opens the same page and counts the taps."}
              </p>
            )}
          </fieldset>

          <Recipients r={r} email={email} sms={sms} balance={balance} name="msg">
            {r.to.includes("PUBLIC") && (
              <div>
                <span className={labelCls}>On the website as</span>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="On the website as">
                  {Object.entries(CATEGORIES).map(([key, label]) => (
                    <label
                      key={key}
                      className={`cursor-pointer rounded-full border px-3 py-1.5 text-label-md ${form.category === key ? "border-secondary bg-secondary text-on-secondary" : "border-outline-variant"}`}
                    >
                      <input type="radio" name="msg-category" value={key} checked={form.category === key} onChange={set("category")} className="sr-only" />
                      {label}
                    </label>
                  ))}
                </div>
                <p className="text-[12px] text-on-surface-variant mt-1.5">Visitors can filter the Announcements page by this.</p>
              </div>
            )}
          </Recipients>

          <WhenPicker later={later} setLater={setLater} at={at} setAt={setAt} name="msg-when" />

          {email && (
            <details className="group rounded-lg border border-outline-variant">
              <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-body-sm">
                <span>
                  <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Email design:</span>{" "}
                  {EMAIL_DESIGNS[form.emailDesign]?.label}
                </span>
                <span className="flex items-center gap-1 text-label-md text-primary">
                  Change <span className="material-symbols-outlined text-[18px] transition-transform group-open:rotate-180">expand_more</span>
                </span>
              </summary>
              <fieldset className="px-3 pb-3">
                <legend className="sr-only">Email design</legend>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2">
                  {Object.entries(EMAIL_DESIGNS).map(([key, d]) => (
                    <label
                      key={key}
                      className={`cursor-pointer rounded-lg border-2 p-2 transition-colors ${
                        form.emailDesign === key ? "border-primary bg-primary/5" : "border-outline-variant hover:border-primary/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="emailDesign"
                        value={key}
                        checked={form.emailDesign === key}
                        onChange={() => setForm({ ...form, emailDesign: key })}
                        className="sr-only"
                      />
                      <DesignThumb design={key} />
                      <span className="block text-label-md text-on-surface mt-1.5">{d.label}</span>
                    </label>
                  ))}
                </div>
                <p className="text-[12px] text-on-surface-variant mt-2">{EMAIL_DESIGNS[form.emailDesign]?.hint}</p>
              </fieldset>
            </details>
          )}

          {error && (
            <p className="text-error text-body-sm" role="alert">
              {error}
            </p>
          )}

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => run("send")}
              disabled={!!busy || short}
              className="w-full bg-primary text-on-primary py-3 rounded-lg font-label-md text-label-md disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">{later ? "schedule_send" : "send"}</span>
              {busy === "send" ? "Working…" : `${later ? "Schedule" : "Send"} ${[email && "email", sms && "SMS"].filter(Boolean).join(" + ")}`}
            </button>
            {short && (
              <p className="text-error text-body-sm">
                Not enough SMS credits: about {needed} needed, {balance.balance} left. Top up first, or{" "}
                <button type="button" onClick={onRefreshBalance} className="underline">check again</button>.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => run("draft")}
                disabled={!!busy}
                className="flex-1 border border-primary text-primary py-2.5 rounded-lg font-label-md text-label-md disabled:opacity-50"
              >
                {busy === "draft" ? "Saving…" : "Save draft"}
              </button>
              <button
                type="button"
                onClick={() => run("publish")}
                disabled={!!busy}
                className="flex-1 border border-outline-variant text-on-surface-variant py-2.5 rounded-lg font-label-md text-label-md disabled:opacity-50"
              >
                {busy === "publish" ? "Publishing…" : "Post without sending"}
              </button>
            </div>
          </div>
        </section>

        {/* What they'll receive */}
        <section aria-labelledby="preview-heading" className="flex flex-col gap-5 lg:sticky lg:top-0">
          <h3 id="preview-heading" className="sr-only">Preview</h3>
          {email && (
            <div className={cardCls}>
              <h4 className="flex items-center gap-1.5 font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-3">
                <span className="material-symbols-outlined text-[18px]">mail</span>
                Email
              </h4>
              <div className="border border-outline-variant rounded-lg overflow-hidden bg-surface">
                <p className="px-3 py-2 border-b border-outline-variant text-body-sm text-on-surface-variant">
                  <span className="font-semibold text-on-surface">Subject:</span> {form.title || "Announcement title"}
                </p>
                <iframe title="Email preview" sandbox="" className="w-full border-0 block" style={{ height: channel === "BOTH" ? 480 : 620 }} srcDoc={emailPreview(form)} />
              </div>
              <p className="text-[12px] text-on-surface-variant mt-2">
                To {[groupLabel(groupsFor(r.to, "email")), who.emails && `${who.emails} added`].filter(Boolean).join(" + ") || "the addresses you add"}. Change the
                wording around it in{" "}
                <Link href="/portal/admin/content/pages/announcements" className="text-primary underline">
                  Content Management → Announcements
                </Link>
                .
              </p>
            </div>
          )}
          {sms && (
            <div className={cardCls}>
              <h4 className="flex items-center gap-1.5 font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-3">
                <span className="material-symbols-outlined text-[18px]">sms</span>
                SMS
              </h4>
              <div className="rounded-2xl bg-surface-container-low p-4">
                <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-surface-container-lowest border border-outline-variant px-4 py-3 text-body-sm whitespace-pre-wrap break-words">
                  {text || <span className="text-on-surface-variant">Your text will appear here…</span>}
                </div>
              </div>
              <p className={`text-[12px] mt-2 ${short ? "text-error" : "text-on-surface-variant"}`}>
                To {[groupLabel(groupsFor(r.to, "sms")), who.phones && `${who.phones} added`].filter(Boolean).join(" + ") || "the numbers you add"}
                {people != null && ` (${people} ${people === 1 ? "person" : "people"})`} · {segments} SMS each
                {needed != null && ` · about ${needed} credit${needed === 1 ? "" : "s"}`}
                {balance?.balance != null && ` · ${balance.balance} left`}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/** The Arkesel account's SMS credits (one per person per text), with a refresh button. */
function SmsCredits({ balance, onRefresh }) {
  let text;
  if (!balance) text = "Checking SMS credits…";
  else if (balance.configured === false) text = "SMS isn't set up (no Arkesel API key).";
  else if (balance.checkFailed || balance.balance == null) text = "Couldn't check the SMS credits right now.";
  else
    text = (
      <>
        <strong className={balance.isLow ? "text-error" : "text-primary"}>
          {balance.balance} SMS credit{balance.balance === 1 ? "" : "s"}
        </strong>{" "}
        left
        {balance.mainBalance != null && ` · account GHS ${balance.mainBalance.toFixed(2)}`}
        {balance.recipients > 0 &&
          ` · enough for about ${Math.floor(balance.balance / balance.recipients)} text${Math.floor(balance.balance / balance.recipients) === 1 ? "" : "s"} to ${
            balance.recipients === 1 ? "your 1 student" : `all ${balance.recipients} students`
          }`}
      </>
    );
  return (
    <p className="mt-2 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full bg-surface-container-low px-3 py-1.5 text-body-sm text-on-surface-variant" aria-live="polite">
      <span className="material-symbols-outlined text-[18px]">sms</span>
      <span>{text}</span>
      {balance && (
        <button type="button" onClick={onRefresh} disabled={balance.refreshing} className="text-secondary hover:underline disabled:opacity-50">
          {balance.refreshing ? "Checking…" : "Refresh"}
        </button>
      )}
    </p>
  );
}

/**
 * Send an announcement: email, SMS or both, now or at a set time. Email goes to the
 * announcement's audience; the SMS goes to the group chosen here (title first).
 */
function SendDialog({ announcement: a, balance, emailPreview, onClose, onDone }) {
  const [channel, setChannel] = useState("EMAIL");
  const { email, sms } = CHANNELS[channel];
  const r = useRecipients();
  const [design, setDesign] = useState(EMAIL_DESIGNS[a.emailDesign] ? a.emailDesign : "classic");
  const [later, setLater] = useState(false);
  const [at, setAt] = useState(nextHour);
  const [showPreview, setShowPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const text = smsMessage(a);
  const segments = estimateSmsSegments(text);
  const who = recipientsPayload(r, email, sms);
  const { needed, short } = smsCost({ sms, later, balance, to: r.to, extraPhones: who.phones, segments });

  async function saveDesign(value) {
    setDesign(value);
    await fetch(`/api/admin/announcements/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailDesign: value }),
    }).catch(() => {});
  }

  async function submit(e) {
    e.preventDefault();
    if (who.problem) return setError(who.problem);
    setBusy(true);
    setError("");
    try {
      const sendAt = later ? new Date(at).toISOString() : undefined;
      const res = await fetch(`/api/admin/announcements/${a.id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, sms, ...who.body, sendAt }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) throw new Error(data.error || "Sending failed.");
      if (data.scheduled) {
        onDone(`Scheduled for ${fmtWhen(data.scheduled[0].sendAt)}: ${[email && "email", sms && "SMS"].filter(Boolean).join(" and ")}.`);
      } else {
        onDone(
          [
            data.log && `Emailed ${data.log.successCount}/${data.log.recipientCount}.`,
            data.smsLog && `Texted ${data.smsLog.successCount}/${data.smsLog.recipientCount}.`,
            data.arkeselError && `SMS problem: ${data.arkeselError}`,
          ]
            .filter(Boolean)
            .join(" "),
        );
      }
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const box = "rounded-xl border border-outline-variant p-4 space-y-2";
  return (
    <div className="dialog-backdrop fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={`Send "${a.title}"`}
        className="bg-surface rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
      >
        <div className="flex justify-between items-start gap-3">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-primary">Send announcement</h3>
            <p className="text-body-sm text-on-surface-variant">{a.title}</p>
          </div>
          <button type="button" onClick={onClose} className="text-on-surface-variant" aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <ChannelPicker value={channel} onChange={setChannel} name="send-channel" />

        {email && (
        <section className={box}>
          <h4 className="flex items-center gap-2 font-label-md text-label-md">
            <span className="material-symbols-outlined text-[20px]">mail</span> Email
          </h4>
            <>
              <details className="group">
                <summary className="cursor-pointer text-body-sm text-on-surface-variant flex items-center gap-1">
                  Design: <strong className="text-on-surface">{EMAIL_DESIGNS[design]?.label}</strong>
                  <span className="text-primary">· change</span>
                  <span className="material-symbols-outlined text-[18px] text-primary transition-transform group-open:rotate-180">expand_more</span>
                </summary>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {Object.entries(EMAIL_DESIGNS).map(([key, d]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => saveDesign(key)}
                      aria-pressed={design === key}
                      className={`rounded-lg border-2 p-2 text-left ${design === key ? "border-primary bg-primary/5" : "border-outline-variant"}`}
                    >
                      <DesignThumb design={key} />
                      <span className="block text-label-md mt-1">{d.label}</span>
                    </button>
                  ))}
                </div>
              </details>
              <button type="button" onClick={() => setShowPreview((v) => !v)} className="text-label-md text-primary inline-flex items-center gap-1">
                <span className="material-symbols-outlined text-[18px]">visibility</span>
                {showPreview ? "Hide preview" : "Preview email"}
              </button>
              {showPreview && (
                <iframe title="Email preview" sandbox="" className="w-full border border-outline-variant rounded-lg block" style={{ height: 420 }} srcDoc={emailPreview({ ...a, emailDesign: design })} />
              )}
            </>
        </section>
        )}

        {sms && (
        <section className={box}>
          <h4 className="flex items-center gap-2 font-label-md text-label-md">
            <span className="material-symbols-outlined text-[20px]">sms</span> SMS
          </h4>
            <>
              <div className="rounded-lg bg-surface-container-low p-3 text-body-sm whitespace-pre-wrap">{text}</div>
              <p className={`text-label-md ${short ? "text-error" : "text-on-surface-variant"}`}>
                {text.length} characters · {segments} SMS each
                {needed != null && ` · about ${needed} credit${needed === 1 ? "" : "s"}`}
                {balance?.balance != null && ` · you have ${balance.balance}`}
                {short && ": top up first"}
              </p>
            </>
        </section>
        )}

        <Recipients r={r} email={email} sms={sms} balance={balance} name="send" showPublic={false} />

        <WhenPicker later={later} setLater={setLater} at={at} setAt={setAt} name="send-when" />

        {error && (
          <p className="text-error text-body-sm" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy || short}
          className="w-full bg-primary text-on-primary py-2.5 rounded-lg font-label-md text-label-md disabled:opacity-50 inline-flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">{later ? "schedule_send" : "send"}</span>
          {busy ? "Working…" : `${later ? "Schedule" : "Send"} ${[email && "email", sms && "SMS"].filter(Boolean).join(" + ")}`}
        </button>
      </form>
    </div>
  );
}
