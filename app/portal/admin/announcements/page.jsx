"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { announcementEmail, EMAIL_DESIGNS } from "@/lib/emailTemplates";
import NewsletterSubscribers from "@/components/NewsletterSubscribers";
import { estimateSmsSegments } from "@/lib/smsUtils";

const CATEGORY_LABELS = { EVENT: "Event", RETREAT: "Retreat", MEETING: "Meeting", GENERAL: "General" };
const CATEGORY_STYLES = {
  EVENT: "bg-primary-container/10 text-primary",
  RETREAT: "bg-secondary-fixed/20 text-on-secondary-fixed-variant",
  MEETING: "bg-tertiary-fixed/40 text-on-tertiary-fixed-variant",
  GENERAL: "bg-surface-variant text-on-surface-variant",
};

const emptyForm = {
  title: "",
  body: "",
  smsBody: "",
  audience: "PUBLIC",
  category: "GENERAL",
  isUrgent: false,
  status: "DRAFT",
  emailDesign: "classic",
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

// Who each audience reaches. Keep in step with app/api/admin/announcements/[id]/send.
const AUDIENCES = {
  PUBLIC: {
    label: "Public + Students",
    hint: "On the public website, emailed to students and newsletter subscribers, SMS to students.",
    publicPage: true,
    sms: true,
    emailTo: "Sent to approved students and newsletter subscribers.",
  },
  PUBLIC_ONLY: {
    label: "Public only",
    hint: "On the public website and emailed to newsletter subscribers. Students are not emailed or texted.",
    publicPage: true,
    sms: false,
    emailTo: "Sent to newsletter subscribers only.",
  },
  STUDENTS: {
    label: "Students only",
    hint: "Not on the public website. Emailed and texted to approved students only.",
    publicPage: false,
    sms: true,
    emailTo: "Sent to approved students only.",
  },
};

function PreviewBlock({ title, icon, note, off, children }) {
  return (
    <section>
      <h4 className="flex items-center gap-1.5 font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-2">
        <span className="material-symbols-outlined text-[18px]">{icon}</span>
        {title}
      </h4>
      {off ? (
        <p className="text-body-sm text-on-surface-variant bg-surface-container-low rounded-lg p-3">{off}</p>
      ) : (
        <>
          {children}
          {note && <p className="text-[12px] text-on-surface-variant mt-1">{note}</p>}
        </>
      )}
    </section>
  );
}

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
  const [previewing, setPreviewing] = useState(null); // an announcement whose email is open
  const [announcements, setAnnouncements] = useState([]);
  const [emailText, setEmailText] = useState(null);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState(null);
  const [showCompose, setShowCompose] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [sendingId, setSendingId] = useState(null);
  const [sendMessage, setSendMessage] = useState({});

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
    try {
      const res = await fetch("/api/admin/sms-balance");
      const data = await res.json();
      setBalance(data);
    } catch (err) {
      console.error(err);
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

  async function handleSave(publish) {
    setError("");
    if (!form.title || !form.body) {
      setError("Title and body are required.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, status: publish ? "PUBLISHED" : "DRAFT" }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setForm(emptyForm);
      setShowCompose(false);
      fetchAnnouncements();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSend(id, channel) {
    setSendingId(`${id}-${channel}`);
    setSendMessage((prev) => ({ ...prev, [id]: null }));
    try {
      const res = await fetch(`/api/admin/announcements/${id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const log = data.log;
      setSendMessage((prev) => ({
        ...prev,
        [id]: `${channel === "EMAIL" ? "Emailed" : "Texted"} ${log.successCount}/${log.recipientCount} recipients.`,
      }));
      fetchAnnouncements();
      fetchBalance();
    } catch (err) {
      setSendMessage((prev) => ({ ...prev, [id]: err.message }));
    } finally {
      setSendingId(null);
    }
  }

  async function changeDesign(a, emailDesign) {
    setAnnouncements((list) => list.map((x) => (x.id === a.id ? { ...x, emailDesign } : x)));
    const res = await fetch(`/api/admin/announcements/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailDesign }),
    });
    if (!res.ok) {
      setSendMessage((prev) => ({ ...prev, [a.id]: "Couldn't change the email design. Please try again." }));
      fetchAnnouncements();
    }
  }

  const previewHtml = (a) =>
    emailText
      ? announcementEmail({
          title: a.title || "Announcement title",
          body: a.body || "Announcement body will appear here...",
          text: emailText,
          design: a.emailDesign,
          category: a.category,
          isUrgent: a.isUrgent,
          siteUrl: typeof window !== "undefined" ? window.location.origin : "",
        }).html
      : "";

  async function handleDelete(id) {
    if (!confirm("Delete this announcement? This also removes its send history.")) return;
    await fetch(`/api/admin/announcements/${id}`, { method: "DELETE" });
    fetchAnnouncements();
  }

  const smsPreviewText = form.smsBody || form.body;
  const segments = estimateSmsSegments(smsPreviewText || "");

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      {balance?.isLow && (
        <div className="mb-stack-md p-4 rounded-lg bg-error-container text-on-error-container flex items-center gap-3">
          <span className="material-symbols-outlined">warning</span>
          <p className="text-body-sm">SMS balance is low (GHS {balance.balance?.toFixed(2)}) — top up your Arkesel account before sending more messages.</p>
        </div>
      )}

      <div className="mb-stack-lg flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-1">Announcements</h2>
          <p className="text-body-md text-on-surface-variant">Publish updates, and send them to members and newsletter subscribers by email or SMS.</p>
        </div>
        <button
          onClick={() => {
            if (tab !== "announcements") router.replace("?", { scroll: false });
            setShowCompose(true);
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

      {showCompose && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-headline-sm text-headline-sm text-primary">New Announcement</h3>
              <button onClick={() => setShowCompose(false)} className="text-on-surface-variant">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div>
                  <label className="block text-label-md uppercase text-on-surface mb-1">Title</label>
                  <input
                    className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-3 py-2"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-label-md uppercase text-on-surface mb-1">Body</label>
                  <textarea
                    className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-3 py-2"
                    rows={4}
                    value={form.body}
                    onChange={(e) => setForm({ ...form, body: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-label-md uppercase text-on-surface mb-1">SMS Text (optional — defaults to Body above)</label>
                  <textarea
                    className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-3 py-2"
                    rows={2}
                    placeholder="Shorter version for SMS, if the full body is too long"
                    value={form.smsBody}
                    onChange={(e) => setForm({ ...form, smsBody: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-label-md uppercase text-on-surface mb-1">Category</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-3 py-2"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-label-md uppercase text-on-surface mb-1">Audience</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-3 py-2"
                      value={form.audience}
                      onChange={(e) => setForm({ ...form, audience: e.target.value })}
                    >
                      {Object.entries(AUDIENCES).map(([val, a]) => (
                        <option key={val} value={val}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-[12px] text-on-surface-variant mt-1">{AUDIENCES[form.audience]?.hint}</p>
                  </div>
                </div>

                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.isUrgent} onChange={(e) => setForm({ ...form, isUrgent: e.target.checked })} />
                  <span className="text-body-sm">Mark as urgent (consider sending SMS)</span>
                </label>

                <fieldset>
                  <legend className="block text-label-md uppercase text-on-surface mb-1">Email design</legend>
                  <div className="grid grid-cols-2 gap-2">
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
                  <p className="text-[12px] text-on-surface-variant mt-1">{EMAIL_DESIGNS[form.emailDesign]?.hint}</p>
                </fieldset>

                {error && <p className="text-error text-body-sm">{error}</p>}

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => handleSave(false)}
                    disabled={saving}
                    className="flex-1 border border-primary text-primary py-2.5 rounded-lg disabled:opacity-60"
                  >
                    Save Draft
                  </button>
                  <button
                    onClick={() => handleSave(true)}
                    disabled={saving}
                    className="flex-1 bg-primary text-on-primary py-2.5 rounded-lg disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Publish"}
                  </button>
                </div>
              </div>

              <div>
                <div className="space-y-5">
                  <PreviewBlock
                    title="Public page"
                    icon="public"
                    off={!AUDIENCES[form.audience]?.publicPage && "Not shown on the public page (students only)."}
                  >
                    <div className="border-l-4 border-secondary bg-surface-container-low rounded-lg p-4">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] uppercase mb-2 ${CATEGORY_STYLES[form.category]}`}>
                        {CATEGORY_LABELS[form.category]}
                      </span>
                      <h4 className="font-headline-sm text-headline-sm text-primary">{form.title || "Announcement title"}</h4>
                      <p className="text-body-sm text-on-surface-variant mt-1 whitespace-pre-wrap">{form.body || "Announcement body will appear here..."}</p>
                    </div>
                  </PreviewBlock>
                  <PreviewBlock title="Email" icon="mail" note={AUDIENCES[form.audience]?.emailTo}>
                    <div className="border border-outline-variant rounded-lg overflow-hidden bg-surface">
                      <p className="px-3 py-2 border-b border-outline-variant text-body-sm text-on-surface-variant">
                        <span className="font-semibold text-on-surface">Subject:</span> {form.title || "Announcement title"}
                      </p>
                      {emailText ? (
                        <iframe
                          title="Email preview"
                          sandbox=""
                          className="w-full border-0 block"
                          style={{ height: 520 }}
                          srcDoc={previewHtml(form)}
                        />
                      ) : (
                        <p className="p-4 text-body-sm text-on-surface-variant">Loading preview…</p>
                      )}
                    </div>
                    <p className="text-[12px] text-on-surface-variant mt-1">
                      Change the wording around it in{" "}
                      <Link href="/portal/admin/content/pages/announcements" className="text-primary underline">
                        Content Management → Announcements
                      </Link>
                      .
                    </p>
                  </PreviewBlock>
                  <PreviewBlock title="SMS" icon="sms" off={!AUDIENCES[form.audience]?.sms && "Not sent by SMS: only students have phone numbers on file."}>
                    <div>
                      <div className="border border-outline-variant rounded-lg p-4 bg-surface-container-low">
                        <p className="text-body-sm whitespace-pre-wrap">{smsPreviewText || "SMS text will appear here..."}</p>
                      </div>
                      <p className="text-label-md text-on-surface-variant mt-2">
                        {smsPreviewText.length} characters · {segments} SMS segment{segments !== 1 ? "s" : ""}
                        {segments > 1 && " (billed per segment)"}
                      </p>
                    </div>
                  </PreviewBlock>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <p className="text-on-surface-variant">Loading...</p>
        ) : announcements.length === 0 ? (
          <p className="text-on-surface-variant">No announcements yet.</p>
        ) : (
          announcements.map((a) => (
            <div key={a.id} className="bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow p-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase ${CATEGORY_STYLES[a.category]}`}>{CATEGORY_LABELS[a.category]}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] uppercase ${a.status === "PUBLISHED" ? "bg-secondary-fixed/20 text-on-secondary-fixed-variant" : "bg-surface-variant text-on-surface-variant"}`}
                    >
                      {a.status}
                    </span>
                    {a.isUrgent && <span className="px-2 py-0.5 rounded-full text-[10px] uppercase bg-error-container text-on-error-container">Urgent</span>}
                    <span className="text-label-md text-on-surface-variant">{AUDIENCES[a.audience]?.label || a.audience}</span>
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

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label className="text-label-md text-on-surface-variant" htmlFor={`design-${a.id}`}>Email design</label>
                    <select
                      id={`design-${a.id}`}
                      value={EMAIL_DESIGNS[a.emailDesign] ? a.emailDesign : "classic"}
                      onChange={(e) => changeDesign(a, e.target.value)}
                      className="bg-surface-container-low border border-outline-variant rounded-lg py-1 pl-2 pr-8 text-label-md"
                    >
                      {Object.entries(EMAIL_DESIGNS).map(([key, d]) => (
                        <option key={key} value={key}>{d.label}</option>
                      ))}
                    </select>
                    <button type="button" onClick={() => setPreviewing(a)} className="inline-flex items-center gap-1 text-label-md text-primary hover:underline">
                      <span className="material-symbols-outlined text-[18px]">visibility</span>
                      Preview email
                    </button>
                  </div>

                  {sendMessage[a.id] && <p className="text-body-sm text-primary mt-2">{sendMessage[a.id]}</p>}
                </div>

                <div className="flex md:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => handleSend(a.id, "EMAIL")}
                    disabled={sendingId === `${a.id}-EMAIL`}
                    className="px-4 py-2 border border-primary text-primary rounded-lg text-label-md disabled:opacity-50"
                  >
                    {sendingId === `${a.id}-EMAIL` ? "Sending..." : "Send Email"}
                  </button>
                  <button
                    onClick={() => handleSend(a.id, "SMS")}
                    disabled={sendingId === `${a.id}-SMS`}
                    className="px-4 py-2 bg-secondary text-on-secondary rounded-lg text-label-md disabled:opacity-50"
                  >
                    {sendingId === `${a.id}-SMS` ? "Sending..." : "Send SMS"}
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

      {previewing && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setPreviewing(null)}>
          <div className="bg-surface rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Email preview">
            <div className="flex justify-between items-center px-5 py-3 border-b border-outline-variant">
              <div>
                <p className="font-label-md text-label-md text-on-surface">
                  <span className="text-on-surface-variant">Subject:</span> {previewing.title}
                </p>
                <p className="text-[12px] text-on-surface-variant">{EMAIL_DESIGNS[previewing.emailDesign]?.label || "Classic"} design</p>
              </div>
              <button onClick={() => setPreviewing(null)} className="text-on-surface-variant" aria-label="Close preview">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <iframe title="Email preview" sandbox="" className="w-full border-0 block flex-1" style={{ minHeight: 560 }} srcDoc={previewHtml(previewing)} />
          </div>
        </div>
      )}
    </div>
  );
}
