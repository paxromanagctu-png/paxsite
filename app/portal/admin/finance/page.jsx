"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, SOURCES } from "@/lib/financeCategories";

const card = "bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow";
const input =
  "w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2.5 font-body-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none";
const ghs = (n, digits = 2) => `GHS ${Number(n || 0).toLocaleString("en-GH", { minimumFractionDigits: digits, maximumFractionDigits: 2 })}`;
const iso = (d) => d.toISOString().slice(0, 10);
const shortDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthName = (k, long = false) => new Date(`${k}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: long ? "long" : "short", year: long ? "numeric" : "2-digit", timeZone: "UTC" });
const SOURCE_KEYS = Object.keys(SOURCES);

// Periods, worked out from today. Academic years run September to August.
function periods() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const utc = (yy, mm, dd = 1) => new Date(Date.UTC(yy, mm, dd));
  const ayStart = m >= 8 ? y : y - 1;
  return {
    month: { label: "This month", from: iso(utc(y, m)), to: iso(now) },
    lastMonth: { label: "Last month", from: iso(utc(y, m - 1)), to: iso(utc(y, m, 0)) },
    academic: { label: `Academic year ${ayStart}/${String(ayStart + 1).slice(2)}`, from: iso(utc(ayStart, 8)), to: iso(now) },
    year: { label: `${y}`, from: iso(utc(y, 0)), to: iso(now) },
    last12: { label: "Last 12 months", from: iso(utc(y, m - 11)), to: iso(now) },
    all: { label: "All time", from: "", to: "" },
  };
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="bg-surface rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="font-headline-sm text-headline-sm text-primary">{title}</h3>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full hover:bg-surface-container flex items-center justify-center" aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function RecordModal({ kind, onClose, onSaved }) {
  const categories = kind === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const [form, setForm] = useState({ category: Object.keys(categories)[0], amount: "", date: iso(new Date()), description: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/admin/finance/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, kind }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setBusy(false);
    if (!res?.ok) return setErrors(data?.errors || { form: "Couldn't save it. Please try again." });
    onSaved();
  }

  const err = (k) => errors[k] && <p className="text-error text-body-sm mt-1">{errors[k]}</p>;
  return (
    <Modal title={kind === "EXPENSE" ? "Record money out" : "Record money in"} onClose={onClose}>
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        {kind === "EXPENSE"
          ? "Anything the society spent. Keep the receipt with the treasurer."
          : "Offerings and other money received in cash or by bank. Dues are recorded on Dues Management, and donations on Donations."}
      </p>
      <form onSubmit={save} className="space-y-3">
        <div>
          <label className="block font-label-md text-label-md mb-1" htmlFor="f-category">
            Category
          </label>
          <select id="f-category" className={input} value={form.category} onChange={set("category")}>
            {Object.entries(categories).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
          {err("category")}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-label-md text-label-md mb-1" htmlFor="f-amount">
              Amount (GHS)
            </label>
            <input id="f-amount" inputMode="decimal" className={input} placeholder="e.g. 250.00" value={form.amount} onChange={set("amount")} autoFocus required />
            {err("amount")}
          </div>
          <div>
            <label className="block font-label-md text-label-md mb-1" htmlFor="f-date">
              Date
            </label>
            <input id="f-date" type="date" max={iso(new Date())} className={input} value={form.date} onChange={set("date")} required />
            {err("date")}
          </div>
        </div>
        <div>
          <label className="block font-label-md text-label-md mb-1" htmlFor="f-desc">
            Description
          </label>
          <input
            id="f-desc"
            className={input}
            maxLength={200}
            required
            placeholder={kind === "EXPENSE" ? "e.g. Bus hire for the Easter retreat" : "e.g. Sunday Mass offering, 2nd collection"}
            value={form.description}
            onChange={set("description")}
          />
          {err("description")}
        </div>
        {errors.form && <p className="text-error text-body-sm">{errors.form}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-full border border-outline-variant font-label-md text-label-md">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="px-5 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md disabled:opacity-50">
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function VoidModal({ entry, onClose, onSaved }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch(`/api/admin/finance/entries/${entry.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setBusy(false);
    if (!res?.ok) return setError(data?.error || "Couldn't void it. Please try again.");
    onSaved();
  }

  return (
    <Modal title="Void this record?" onClose={onClose}>
      <p className="font-body-md text-body-md text-on-surface-variant">
        <strong className="text-on-surface">
          {ghs(entry.amount)} · {entry.category}
        </strong>
        <br />
        {entry.description} ({shortDate(entry.date)})
      </p>
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        It stays on record, marked void, and stops counting in the totals. To fix a mistake, void it and record it again correctly.
      </p>
      <form onSubmit={save} className="space-y-3">
        <div>
          <label className="block font-label-md text-label-md mb-1" htmlFor="v-reason">
            Why?
          </label>
          <input id="v-reason" className={input} required minLength={3} maxLength={200} placeholder="e.g. Wrong amount, entered twice" value={reason} onChange={(e) => setReason(e.target.value)} autoFocus />
        </div>
        {error && <p className="text-error text-body-sm">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-full border border-outline-variant font-label-md text-label-md">
            Keep it
          </button>
          <button type="submit" disabled={busy} className="px-5 py-2 rounded-full bg-error text-on-error font-label-md text-label-md disabled:opacity-50">
            {busy ? "Voiding…" : "Void"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// Monthly income, stacked by source. Hover or focus a month for its numbers; the table view lists them all.
function MonthlyChart({ months }) {
  const [hover, setHover] = useState(null);
  const [asTable, setAsTable] = useState(false);
  const income = (m) => SOURCE_KEYS.reduce((n, k) => n + m[k], 0);
  const top = Math.max(1, ...months.map(income));
  const step = 10 ** Math.floor(Math.log10(top));
  const ceiling = Math.ceil(top / step) * step;
  const ticks = [ceiling, ceiling / 2, 0];

  return (
    <section className={`${card} p-stack-md`}>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-primary">Income by month</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2" aria-label="Legend">
            {SOURCE_KEYS.map((k) => (
              <span key={k} className="inline-flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
                <span className="w-3 h-3 rounded-sm" style={{ background: SOURCES[k].color }} />
                {SOURCES[k].label}
              </span>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => setAsTable((t) => !t)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-outline-variant font-label-md text-label-md text-on-surface-variant">
          <span className="material-symbols-outlined text-[18px]">{asTable ? "bar_chart" : "table_rows"}</span>
          {asTable ? "Chart" : "Table"}
        </button>
      </div>

      {months.length === 0 ? (
        <p className="text-on-surface-variant font-body-sm text-body-sm py-8 text-center">Nothing recorded in this period.</p>
      ) : asTable ? (
        <div className="overflow-x-auto">
          <table className="w-full font-body-sm text-body-sm">
            <thead>
              <tr className="text-left text-on-surface-variant border-b border-surface-variant">
                <th className="py-2 pr-3 font-semibold">Month</th>
                {SOURCE_KEYS.map((k) => (
                  <th key={k} className="py-2 px-3 font-semibold text-right whitespace-nowrap">
                    {SOURCES[k].label}
                  </th>
                ))}
                <th className="py-2 px-3 font-semibold text-right">Income</th>
                <th className="py-2 px-3 font-semibold text-right">Spending</th>
                <th className="py-2 pl-3 font-semibold text-right">Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {[...months].reverse().map((m) => (
                <tr key={m.month}>
                  <td className="py-2 pr-3 whitespace-nowrap">{monthName(m.month, true)}</td>
                  {SOURCE_KEYS.map((k) => (
                    <td key={k} className="py-2 px-3 text-right tabular-nums">
                      {m[k] ? ghs(m[k]) : "—"}
                    </td>
                  ))}
                  <td className="py-2 px-3 text-right tabular-nums font-semibold">{ghs(income(m))}</td>
                  <td className="py-2 px-3 text-right tabular-nums">{m.spending ? ghs(m.spending) : "—"}</td>
                  <td className={`py-2 pl-3 text-right tabular-nums font-semibold ${income(m) - m.spending < 0 ? "text-error" : ""}`}>{ghs(income(m) - m.spending)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex gap-2">
          <div className="flex flex-col justify-between h-52 text-[11px] text-on-surface-variant text-right tabular-nums pb-5 shrink-0" aria-hidden="true">
            {ticks.map((t) => (
              <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
                {t >= 1000 ? `${t / 1000}k` : t}
              </span>
            ))}
          </div>
          <div className="relative flex-1 min-w-0">
            <div className="absolute inset-x-0 top-0 h-52 pb-5 flex flex-col justify-between pointer-events-none" aria-hidden="true">
              {ticks.map((t) => (
                <div key={t} className={`border-t ${t === 0 ? "border-outline" : "border-surface-variant"}`} />
              ))}
            </div>
            <div className="relative h-52 flex items-stretch gap-[2px] overflow-x-auto">
              {months.map((m, i) => {
                const total = income(m);
                return (
                  <button
                    key={m.month}
                    type="button"
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    aria-label={`${monthName(m.month, true)}: ${ghs(total)} income, ${ghs(m.spending)} spending`}
                    className={`relative flex-1 min-w-[18px] flex flex-col justify-end items-center pb-5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary ${hover === i ? "bg-primary/5" : ""}`}
                  >
                    <div className="w-full max-w-[36px] flex flex-col-reverse gap-[2px]" style={{ height: `${(total / ceiling) * 100}%` }}>
                      {SOURCE_KEYS.filter((k) => m[k] > 0).map((k, idx, arr) => (
                        <div
                          key={k}
                          style={{ height: `${(m[k] / total) * 100}%`, background: SOURCES[k].color, minHeight: 2 }}
                          className={idx === arr.length - 1 ? "rounded-t" : ""}
                        />
                      ))}
                    </div>
                    <span className="absolute bottom-0 text-[11px] text-on-surface-variant whitespace-nowrap">
                      {months.length > 14 && i % 2 ? "" : monthName(m.month)}
                    </span>
                  </button>
                );
              })}
            </div>
            {hover !== null && (
              <div
                role="status"
                className="absolute z-10 top-2 bg-surface-container-lowest border border-surface-variant rounded-lg shadow-lg p-3 font-body-sm text-body-sm w-56 pointer-events-none"
                style={{ left: `clamp(0px, calc(${((hover + 0.5) / months.length) * 100}% - 112px), calc(100% - 224px))` }}
              >
                <p className="font-semibold text-on-surface mb-1">{monthName(months[hover].month, true)}</p>
                {SOURCE_KEYS.map((k) => (
                  <p key={k} className="flex items-center gap-2 text-on-surface-variant">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ background: SOURCES[k].color }} />
                    <span className="flex-1">{SOURCES[k].label}</span>
                    <span className="tabular-nums text-on-surface">{ghs(months[hover][k])}</span>
                  </p>
                ))}
                <p className="flex justify-between border-t border-surface-variant mt-1 pt-1 font-semibold text-on-surface">
                  <span>Income</span>
                  <span className="tabular-nums">{ghs(income(months[hover]))}</span>
                </p>
                <p className="flex justify-between text-on-surface-variant">
                  <span>Spending</span>
                  <span className="tabular-nums">{ghs(months[hover].spending)}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default function Page() {
  const P = useMemo(periods, []);
  const [period, setPeriod] = useState("academic");
  const [custom, setCustom] = useState({ from: P.month.from, to: P.month.to });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [recording, setRecording] = useState(null); // "INCOME" | "EXPENSE"
  const [voiding, setVoiding] = useState(null);
  const [filter, setFilter] = useState("all");
  const [shown, setShown] = useState(30);

  const range = period === "custom" ? custom : P[period];
  const query = new URLSearchParams(Object.entries({ from: range.from, to: range.to }).filter(([, v]) => v)).toString();

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/finance?${query}`).catch(() => null);
    if (res?.ok) {
      setData(await res.json());
      setLoadError("");
    } else setLoadError("Couldn't load the finances. Please reload the page.");
    setLoading(false);
  }, [query]);

  useEffect(() => {
    load();
    setShown(30);
  }, [load]);

  const rows = useMemo(() => {
    const all = data?.transactions || [];
    if (filter === "in") return all.filter((t) => t.kind === "INCOME");
    if (filter === "out") return all.filter((t) => t.kind === "EXPENSE");
    if (filter === "manual") return all.filter((t) => t.manual);
    return all;
  }, [data, filter]);

  const t = data?.totals;
  const periodLabel = period === "custom" ? `${shortDate(custom.from)} – ${shortDate(custom.to)}` : P[period].label;

  return (
    <div className="flex-1 min-w-0 md:ml-64 bg-background min-h-screen px-container-padding-mobile md:px-container-padding-desktop">
      <div className="max-w-[1100px] mx-auto py-stack-lg space-y-stack-md">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">Finance</h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
              Everything the society has received and spent: dues, donations and gifts, offerings, and other money recorded by hand.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setRecording("INCOME")} className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md">
              <span className="material-symbols-outlined text-[20px]">add</span> Money in
            </button>
            <button type="button" onClick={() => setRecording("EXPENSE")} className="inline-flex items-center gap-2 px-4 py-2.5 border border-primary text-primary rounded-full font-label-md text-label-md">
              <span className="material-symbols-outlined text-[20px]">remove</span> Money out
            </button>
          </div>
        </header>

        {/* Period */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Period">
            {[...Object.entries(P), ["custom", { label: "Custom dates" }]].map(([k, p]) => (
              <button
                key={k}
                type="button"
                aria-pressed={period === k}
                onClick={() => setPeriod(k)}
                className={`shrink-0 px-4 py-2 rounded-full border font-label-md text-label-md transition-colors ${
                  period === k ? "bg-primary text-on-primary border-primary" : "bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:border-primary/50"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          {period === "custom" && (
            <div className="flex items-center gap-2">
              <input type="date" aria-label="From" className={`${input} w-auto`} value={custom.from} max={custom.to} onChange={(e) => e.target.value && setCustom((c) => ({ ...c, from: e.target.value }))} />
              <span className="text-on-surface-variant">to</span>
              <input type="date" aria-label="To" className={`${input} w-auto`} value={custom.to} min={custom.from} onChange={(e) => e.target.value && setCustom((c) => ({ ...c, to: e.target.value }))} />
            </div>
          )}
          <div className="lg:ml-auto flex gap-2 self-start">
            <a href={`/api/admin/finance?${query}${query ? "&" : ""}format=pdf`} className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-full font-label-md text-label-md">
              <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span> PDF report
            </a>
            <a href={`/api/admin/finance?${query}${query ? "&" : ""}format=csv`} className="inline-flex items-center gap-2 px-4 py-2 border border-outline-variant text-on-surface-variant rounded-full font-label-md text-label-md">
              <span className="material-symbols-outlined text-[20px]">download</span> CSV
            </a>
          </div>
        </div>

        {loadError && <p className="p-4 rounded-lg bg-error-container text-on-error-container">{loadError}</p>}

        {data && (
          <div className={`space-y-stack-md transition-opacity ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
            {/* Headline numbers */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter">
              {[
                ["trending_up", "Money in", ghs(t.income), "text-primary"],
                ["trending_down", "Money out", ghs(t.spending), "text-primary"],
                [t.net < 0 ? "warning" : "savings", t.net < 0 ? "Shortfall" : "Gained", ghs(Math.abs(t.net)), t.net < 0 ? "text-error" : "text-secondary"],
              ].map(([icon, label, value, tone]) => (
                <div key={label} className={`${card} p-stack-md`}>
                  <div className="flex items-center gap-2 text-on-surface-variant mb-2">
                    <span className="material-symbols-outlined text-[20px]">{icon}</span>
                    <span className="font-label-md text-label-md uppercase tracking-wider">{label}</span>
                  </div>
                  <p className={`font-headline-md text-headline-md tabular-nums ${tone}`}>{value}</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{periodLabel}</p>
                </div>
              ))}
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-gutter items-start">
              {/* Income by source */}
              <section className={`${card} lg:col-span-3 overflow-hidden`}>
                <h2 className="font-headline-sm text-headline-sm text-primary p-stack-md pb-3">Where the money came from</h2>
                <ul className="divide-y divide-surface-variant">
                  {SOURCE_KEYS.map((k) => {
                    const s = data.sources[k];
                    const share = t.income ? (s.total / t.income) * 100 : 0;
                    return (
                      <li key={k} className="px-stack-md py-3">
                        <div className="flex items-center gap-3">
                          <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: SOURCES[k].color }} />
                          <span className="flex-1 font-body-md text-body-md text-on-surface">{SOURCES[k].label}</span>
                          <span className="font-body-md text-body-md font-semibold tabular-nums">{ghs(s.total)}</span>
                        </div>
                        <div className="ml-6 mt-1.5 h-1.5 rounded-full bg-surface-container overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${share}%`, background: SOURCES[k].color }} />
                        </div>
                        <p className="ml-6 mt-1 font-body-sm text-body-sm text-on-surface-variant">
                          {Math.round(share)}% of income
                          {s.online > 0 && ` · ${ghs(s.online)} online`}
                          {s.cash > 0 && ` · ${ghs(s.cash)} cash / bank`}
                          {s.count > 0 && ` · ${s.count} payment${s.count === 1 ? "" : "s"}`}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>

              {/* Spending */}
              <section className={`${card} lg:col-span-2 overflow-hidden`}>
                <h2 className="font-headline-sm text-headline-sm text-primary p-stack-md pb-3">Where it went</h2>
                {data.spending.length === 0 ? (
                  <p className="px-stack-md pb-stack-md font-body-sm text-body-sm text-on-surface-variant">No spending recorded in this period.</p>
                ) : (
                  <ul className="divide-y divide-surface-variant">
                    {data.spending.map((s) => (
                      <li key={s.key} className="px-stack-md py-3 flex items-center gap-3 font-body-md text-body-md">
                        <span className="flex-1 text-on-surface">{s.label}</span>
                        <span className="tabular-nums font-semibold">{ghs(s.total)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <MonthlyChart months={data.months} />

            {/* Every transaction */}
            <section className={`${card} overflow-hidden`}>
              <div className="p-stack-md pb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline-sm text-headline-sm text-primary">Transactions</h2>
                <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Show">
                  {[
                    ["all", "All"],
                    ["in", "Money in"],
                    ["out", "Money out"],
                    ["manual", "Recorded by hand"],
                  ].map(([k, l]) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={filter === k}
                      onClick={() => {
                        setFilter(k);
                        setShown(30);
                      }}
                      className={`shrink-0 px-3 py-1.5 rounded-full border font-label-md text-label-md ${
                        filter === k ? "bg-primary text-on-primary border-primary" : "border-outline-variant text-on-surface-variant"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              {rows.length === 0 ? (
                <p className="px-stack-md pb-stack-md font-body-sm text-body-sm text-on-surface-variant">Nothing here for this period.</p>
              ) : (
                <ul className="divide-y divide-surface-variant">
                  {rows.slice(0, shown).map((r) => (
                    <li key={r.id} className={`px-stack-md py-3 flex items-start gap-3 ${r.voidedAt ? "opacity-60" : ""}`}>
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${r.kind === "INCOME" ? "bg-secondary/10 text-secondary" : "bg-error/10 text-error"}`}
                      >
                        <span className="material-symbols-outlined text-[20px]">{r.kind === "INCOME" ? "south_west" : "north_east"}</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`font-body-md text-body-md text-on-surface ${r.voidedAt ? "line-through" : ""}`}>
                          <span className="font-semibold">{r.category}</span>
                          <span className="text-on-surface-variant"> · {r.description}</span>
                        </p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          {shortDate(r.date)} · {r.how}
                          {r.recordedBy && ` by ${r.recordedBy}`}
                          {r.reference && ` · ${r.reference}`}
                        </p>
                        {r.voidedAt && <p className="font-body-sm text-body-sm text-error">Void: {r.voidReason}</p>}
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`font-body-md text-body-md font-semibold tabular-nums ${r.kind === "EXPENSE" ? "text-error" : "text-primary"}`}>
                          {r.kind === "EXPENSE" ? "−" : "+"}
                          {ghs(r.amount)}
                        </p>
                        {!r.manual && (
                          <a href={`/api/receipts/${r.id}`} className="font-label-md text-[12px] text-on-surface-variant hover:text-primary underline underline-offset-2">
                            Receipt
                          </a>
                        )}
                        {r.manual && !r.voidedAt && (
                          <button type="button" onClick={() => setVoiding(r)} className="font-label-md text-[12px] text-on-surface-variant hover:text-error underline underline-offset-2">
                            Void
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {rows.length > shown && (
                <div className="p-3 border-t border-surface-variant text-center">
                  <button type="button" onClick={() => setShown((n) => n + 30)} className="px-4 py-2 rounded-full border border-outline-variant font-label-md text-label-md text-on-surface-variant">
                    Show more ({rows.length - shown} left)
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
        {!data && !loadError && <p className="text-on-surface-variant">Loading…</p>}
      </div>

      {recording && (
        <RecordModal
          kind={recording}
          onClose={() => setRecording(null)}
          onSaved={() => {
            setRecording(null);
            load();
          }}
        />
      )}
      {voiding && (
        <VoidModal
          entry={voiding}
          onClose={() => setVoiding(null)}
          onSaved={() => {
            setVoiding(null);
            load();
          }}
        />
      )}
    </div>
  );
}
