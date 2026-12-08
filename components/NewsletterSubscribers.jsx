"use client";

import { useEffect, useState } from "react";
import { leave } from "@/lib/leave";

const input = "w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 font-body-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/30";
const date = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** The Subscribers tab of Admin → Announcements: people on the newsletter list. */
export default function NewsletterSubscribers({ onCount }) {
  const [data, setData] = useState(null);
  const [q, setQ] = useState("");
  const [listError, setListError] = useState("");
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [addMsg, setAddMsg] = useState({ ok: "", error: "" });

  async function load(query = q) {
    try {
      const res = await fetch(`/api/admin/newsletter?q=${encodeURIComponent(query)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setData(json);
      onCount?.(json.total);
      setListError("");
    } catch {
      setListError("Couldn't load subscribers. Please reload the page.");
    }
  }

  useEffect(() => {
    const t = setTimeout(() => load(q), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  async function add(e) {
    e.preventDefault();
    setAdding(true);
    setAddMsg({ ok: "", error: "" });
    try {
      const res = await fetch("/api/admin/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) return setAddMsg({ ok: "", error: json.error || "Couldn't add. Please try again." });
      setAddMsg({ ok: `Added ${json.subscriber.email}. They've been sent the welcome email.`, error: "" });
      setEmail("");
      load();
    } catch {
      setAddMsg({ ok: "", error: "Couldn't add. Please check your connection." });
    } finally {
      setAdding(false);
    }
  }

  async function remove(s) {
    if (!confirm(`Remove ${s.email} from the newsletter? They'll stop receiving newsletter emails.`)) return;
    // Optimistic: off the list at once; the reload afterwards puts it back if it failed.
    const gone = leave(s.id, () => setData((d) => d && { ...d, total: d.total - 1, subscribers: d.subscribers.filter((x) => x.id !== s.id) }));
    const res = await fetch(`/api/admin/newsletter/${s.id}`, { method: "DELETE" }).catch(() => null);
    await gone;
    if (!res?.ok) setListError((await res?.json().catch(() => ({})))?.error || "Couldn't remove. Please try again.");
    load();
  }

  const list = data?.subscribers || [];

  return (
    <div>
      <p className="font-body-md text-body-md text-on-surface-variant mb-stack-md max-w-3xl">
        People who signed up for email updates in the website footer or on the Spiritual Library page. They don't need an account. Each one gets a
        welcome email, and every email they receive has an unsubscribe link. To email them, send an announcement whose audience is{" "}
        <strong>Public + Students</strong> or <strong>Public only</strong>.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter mb-stack-lg">
        <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-5">
          <p className="font-label-md text-label-md text-on-surface-variant">Subscribers</p>
          <p className="font-headline-md text-headline-md text-primary mt-1">{data ? data.total : "…"}</p>
        </div>
        <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-5">
          <p className="font-label-md text-label-md text-on-surface-variant">Joined in the last 7 days</p>
          <p className="font-headline-md text-headline-md text-primary mt-1">{data ? data.lastWeek : "…"}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-start">
        <div className="space-y-gutter">

          <form onSubmit={add} noValidate className="bg-surface-container-lowest rounded-xl p-6 border border-surface-variant space-y-3">
            <h3 className="font-headline-sm text-headline-sm text-primary">Add a subscriber</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Only add people who asked to join, for example on a sign-up sheet at an event.
            </p>
            <label className="block font-label-md text-label-md text-on-surface" htmlFor="n-email">Email address</label>
            <input id="n-email" type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} />
            {addMsg.error && <p className="text-error font-body-sm text-body-sm" role="alert">{addMsg.error}</p>}
            {addMsg.ok && <p className="text-primary font-body-sm text-body-sm" role="status">{addMsg.ok}</p>}
            <button type="submit" disabled={adding || !email.trim()} className="w-full bg-primary text-on-primary py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60">
              {adding ? "Adding…" : "Add subscriber"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-3">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">search</span>
              <input
                type="search"
                className={`${input} pl-10`}
                placeholder="Search by email"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search subscribers by email"
              />
            </div>
            <a
              href={`/api/admin/newsletter?format=csv&q=${encodeURIComponent(q)}`}
              className="inline-flex items-center gap-2 border border-outline-variant text-primary px-4 py-2 rounded-full font-label-md text-label-md hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-[20px]">download</span>
              CSV
            </a>
          </div>

          {listError && <p className="text-error font-body-sm text-body-sm" role="alert">{listError}</p>}
          {data && data.matching > list.length && (
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Showing the newest {list.length} of {data.matching}. Search to find someone, or download the CSV for the full list.
            </p>
          )}

          {!data ? (
            <p className="text-on-surface-variant">Loading…</p>
          ) : list.length === 0 ? (
            <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-stack-lg text-center text-on-surface-variant flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-4xl text-outline">mail</span>
              {q ? "No subscriber matches that search." : "No one has subscribed yet. The sign-up form is in the footer of every public page."}
            </div>
          ) : (
            <ul className="bg-surface-container-lowest border border-surface-variant rounded-xl divide-y divide-surface-variant">
              {list.map((s) => (
                <li key={s.id} data-leave={s.id} className="flex items-center gap-4 px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-body-md text-body-md text-on-surface truncate">{s.email}</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Subscribed {date(s.createdAt)}
                      {s.role && ` · Also ${s.role === "ADMIN" ? "an admin" : "a member"}`}
                    </p>
                  </div>
                  <button type="button" onClick={() => remove(s)} className="w-9 h-9 rounded-full hover:bg-error-container text-error shrink-0" aria-label={`Remove ${s.email}`}>
                    <span className="material-symbols-outlined">person_remove</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
