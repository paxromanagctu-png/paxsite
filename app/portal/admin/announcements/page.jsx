"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { announcementEmail } from "@/lib/emailTemplates";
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
};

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
          <p className="text-body-md text-on-surface-variant">Publish updates, and notify students by email or SMS.</p>
        </div>
        <button
          onClick={() => setShowCompose(true)}
          className="bg-primary text-on-primary px-6 py-2.5 rounded-lg font-label-md hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          New Announcement
        </button>
      </div>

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
                          srcDoc={
                            announcementEmail({
                              title: form.title || "Announcement title",
                              body: form.body || "Announcement body will appear here...",
                              text: emailText,
                              siteUrl: window.location.origin,
                            }).html
                          }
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
    </div>
  );
}
