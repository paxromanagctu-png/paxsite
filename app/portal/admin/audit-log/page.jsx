"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AUDIT_AREAS, auditAction, actorName, TONE_CLASSES } from "@/lib/auditActions";

const RANGES = { "7d": "Last 7 days", "30d": "Last 30 days", "90d": "Last 3 months", "365d": "Last 12 months", all: "All time" };
const input =
  "bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 font-body-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/30";

const dayLabel = (d) => {
  const date = new Date(d);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86400000);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};
const time = (d) => new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export default function Page() {
  const [area, setArea] = useState("");
  const [who, setWho] = useState("");
  const [range, setRange] = useState("30d");
  const [query, setQuery] = useState("");
  const [q, setQ] = useState(""); // query after a short pause
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setQ(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  const params = useMemo(() => {
    const p = new URLSearchParams({ range });
    if (area) p.set("area", area);
    if (who) p.set("who", who);
    if (q) p.set("q", q);
    return p;
  }, [area, who, range, q]);

  useEffect(() => setPage(1), [params]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/audit-log?${params}&page=${page}`);
      if (!res.ok) throw new Error();
      setData(await res.json());
      setLoadError("");
    } catch {
      setLoadError("Couldn't load the activity log. Please reload the page.");
    } finally {
      setLoading(false);
    }
  }, [params, page]);

  useEffect(() => {
    load();
  }, [load]);

  const groups = useMemo(() => {
    const out = [];
    for (const log of data?.logs || []) {
      const label = dayLabel(log.timestamp);
      if (out.at(-1)?.label !== label) out.push({ label, logs: [] });
      out.at(-1).logs.push(log);
    }
    return out;
  }, [data]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const counts = data?.areaCounts || {};

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-stack-md">
        <div>
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">Activity Log</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
            Everything that changes on the platform: who did it and when. Members, dues and gifts, website content, announcements, sign-ins, and the automatic
            daily jobs. Nobody can edit or delete entries. Old routine entries are removed automatically: sign-ins after 6 months, website edits after 2
            years. Money, members and admin access are kept for good.
          </p>
        </div>
        <div className="flex gap-2 self-start md:self-auto">
          <a
            href={`/api/admin/audit-log?${params}&format=pdf`}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md"
          >
            <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span> PDF
          </a>
          <a
            href={`/api/admin/audit-log?${params}&format=csv`}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-primary text-primary rounded-full font-label-md text-label-md"
          >
            <span className="material-symbols-outlined text-[20px]">download</span> CSV
          </a>
        </div>
      </header>

      {/* Areas */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-3 -mx-1 px-1" role="tablist" aria-label="Area">
        {[["", { label: "Everything", icon: "list" }], ...Object.entries(AUDIT_AREAS)].map(([key, a]) => {
          const active = area === key;
          const n = key ? counts[key] : counts.all;
          return (
            <button
              key={key || "all"}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setArea(key)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full border font-label-md text-label-md transition-colors ${
                active ? "bg-primary text-on-primary border-primary" : "bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:border-primary/50"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{a.icon}</span>
              {a.label}
              {n !== undefined && <span className={`text-[12px] ${active ? "text-on-primary/80" : "text-outline"}`}>{n}</span>}
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-stack-md">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
          <input type="search" aria-label="Search the activity log" className={`${input} w-full pl-10`} placeholder="Search names, titles, amounts…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select className={`${input} sm:w-52`} value={who} onChange={(e) => setWho(e.target.value)} aria-label="Done by">
          <option value="">Done by anyone</option>
          <option value="admins">Any executive</option>
          <option value="members">Members</option>
          <option value="system">Automatic</option>
          {data?.admins?.length > 0 && (
            <optgroup label="Executives">
              {data.admins.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>
        <select className={`${input} sm:w-44`} value={range} onChange={(e) => setRange(e.target.value)} aria-label="When">
          {Object.entries(RANGES).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <section className="bg-surface-container-lowest rounded-xl border border-surface-variant overflow-hidden" aria-busy={loading}>
        {loadError ? (
          <p className="p-6 text-center text-error">{loadError}</p>
        ) : !data ? (
          <p className="p-6 text-center text-on-surface-variant">Loading…</p>
        ) : data.logs.length === 0 ? (
          <div className="p-10 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl text-outline block mb-2">manage_search</span>
            Nothing matches these filters.
          </div>
        ) : (
          <div className={loading ? "opacity-60 transition-opacity" : ""}>
            {groups.map((g) => (
              <div key={g.label}>
                <h3 className="sticky top-0 z-10 bg-surface-container-low px-4 md:px-6 py-2 font-label-md text-label-md uppercase tracking-wider text-on-surface-variant border-y border-surface-variant first:border-t-0">
                  {g.label}
                </h3>
                <ul className="divide-y divide-surface-variant">
                  {g.logs.map((log) => {
                    const a = auditAction(log.action);
                    return (
                      <li key={log.id} className="px-4 md:px-6 py-3 flex gap-3 items-start">
                        <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${TONE_CLASSES[a.tone || "neutral"]}`} title={AUDIT_AREAS[a.area]?.label}>
                          <span className="material-symbols-outlined text-[20px]">{a.icon}</span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-body-md text-body-md text-on-surface">
                            <span className="font-semibold text-primary">{actorName(log.action, log.actor)}</span>
                            {log.actor?.role === "STUDENT" && <span className="text-on-surface-variant text-body-sm"> (member)</span>}
                            <span className="text-on-surface-variant"> · {a.label}</span>
                          </p>
                          <p className="font-body-sm text-body-sm text-on-surface-variant break-words">{log.target}</p>
                        </div>
                        <time className="font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap" dateTime={log.timestamp}>
                          {time(log.timestamp)}
                        </time>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}

        {data && data.total > data.pageSize && (
          <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3 border-t border-surface-variant font-body-sm text-body-sm text-on-surface-variant">
            <span>
              {(page - 1) * data.pageSize + 1}–{Math.min(page * data.pageSize, data.total)} of {data.total}
            </span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 rounded-full border border-outline-variant disabled:opacity-40">
                Newer
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-full border border-outline-variant disabled:opacity-40"
              >
                Older
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
