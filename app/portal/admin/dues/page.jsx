"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import MonthPicker from "@/components/MonthPicker";

const ghs = (n) => `GHS ${Number(n || 0).toLocaleString("en-GH", { maximumFractionDigits: 2 })}`;
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
const fmtMonth = (d) => new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const input =
  "w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 font-body-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/30";
const ym = (d) => new Date(d).toISOString().slice(0, 7);
const span = (r) => (r.endsOn ? `${fmtMonth(r.startsOn)} – ${fmtMonth(r.endsOn)}` : `from ${fmtMonth(r.startsOn)}`);
const started = (r) => new Date(r.startsOn) <= new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));

function monthsLabel(m) {
  const y = Math.floor(m / 12);
  const r = m % 12;
  return [y && `${y} year${y === 1 ? "" : "s"}`, r && `${r} month${r === 1 ? "" : "s"}`].filter(Boolean).join(" ");
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="dialog-backdrop fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="bg-surface rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-headline-sm text-headline-sm text-primary">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-surface-container flex items-center justify-center"
            aria-label="Close"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

async function send(url, method, body) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Something went wrong. Please try again.");
    err.fields = data.errors || {};
    throw err;
  }
  return data;
}

// How a member stands, in words.
function standing(l) {
  if (l.balance > 0) return { text: `Owes ${ghs(l.balance)}`, sub: `about ${l.monthsBehind} month${l.monthsBehind === 1 ? "" : "s"}`, tone: "text-error" };
  if (l.paidThrough) return { text: "Up to date", sub: `paid to ${fmtMonth(l.paidThrough)}`, tone: "text-primary" };
  return { text: "Up to date", sub: "", tone: "text-primary" };
}

export default function Page() {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [modal, setModal] = useState(null); // { type: "rate" | "payment" | "membership" | "rules", row?, period? }
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/dues");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setData(json);
      setLoadError("");
    } catch {
      setLoadError("Couldn't load dues. Please reload the page.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.rows || []).filter((r) => {
      const keep =
        filter === "ALL"
          ? r.status === "APPROVED"
          : filter === "OWING"
            ? r.ledger.balance > 0
            : filter === "UPTODATE"
              ? r.status === "APPROVED" && r.ledger.balance <= 0
              : r.status === "ALUMNI";
      return keep && (!q || [r.name, r.studentId, r.email].some((x) => x?.toLowerCase().includes(q)));
    });
  }, [data, query, filter]);

  function done(message) {
    setModal(null);
    setNotice(message);
    load();
  }

  async function cancelRate(rate) {
    if (!confirm(`Remove ${rate.name || "this period"} (${span(rate)})? Nobody has been charged for it yet.`)) return;
    try {
      await send(`/api/admin/dues/rates/${rate.id}`, "DELETE");
      done("Period removed.");
    } catch (err) {
      setNotice(err.message);
    }
  }

  if (!data) {
    return (
      <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
        <p className="text-on-surface-variant">{loadError || "Loading…"}</p>
      </div>
    );
  }

  const { stats, settings, current, upcoming, past = [], rates } = data;
  const next = upcoming[0] || null;

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-stack-md">
        <div>
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">Dues</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
            Dues are set for each semester (or academic year): an amount paid every month from the month school starts to the month you vacate. Holidays
            between periods are free. Members owe from the month they joined. They can pay any amount; extra counts towards the coming months.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {rates.length > 0 && (
            <>
              <a
                href="/api/admin/dues/export?format=pdf"
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-primary text-primary rounded-full font-label-md text-label-md"
              >
                <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span> PDF
              </a>
              <a
                href="/api/admin/dues/export"
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-primary text-primary rounded-full font-label-md text-label-md"
              >
                <span className="material-symbols-outlined text-[20px]">download</span> CSV
              </a>
            </>
          )}
          <button
            type="button"
            onClick={() => setModal({ type: "rate" })}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md"
          >
            <span className="material-symbols-outlined text-[20px]">add</span> Add dues period
          </button>
        </div>
      </header>

      {notice && (
        <p className="mb-4 rounded-lg px-4 py-3 bg-secondary-container/30 text-on-surface font-body-sm text-body-sm flex items-center gap-2" role="status">
          <span className="material-symbols-outlined text-[20px] text-secondary">info</span>
          {notice}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter mb-stack-md">
        <section className="lg:col-span-2 bg-surface-container-lowest rounded-xl border border-surface-variant p-6">
          {rates.length === 0 ? (
            <div className="text-center py-6">
              <span className="material-symbols-outlined text-4xl text-outline mb-2 block">payments</span>
              <p className="text-on-surface-variant mb-4">
                No dues set yet. Add the current semester: its name, the monthly amount, and the months from school starting to vacating.
              </p>
              <button
                type="button"
                onClick={() => setModal({ type: "rate" })}
                className="px-5 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md"
              >
                Add dues period
              </button>
            </div>
          ) : (
            <>
              <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">{current ? current.name || "Current period" : "Holiday"}</p>
              <p className="font-headline-md text-headline-md text-primary">
                {current ? ghs(current.amount) : "No dues this month"}
                <span className="font-body-md text-body-md text-on-surface-variant">{current ? ` a month · ${span(current)}` : next ? ` · next period starts ${fmtMonth(next.startsOn)}` : ""}</span>
              </p>
              {current && (
                <button type="button" onClick={() => setModal({ type: "rate", period: current })} className="font-label-md text-label-md text-secondary hover:underline mt-1">
                  Change name or last month
                </button>
              )}
              {upcoming.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {upcoming.map((r) => (
                    <li key={r.id} className="font-body-sm text-body-sm text-on-surface flex flex-wrap items-center gap-x-2">
                      <span className="material-symbols-outlined text-[18px] text-secondary">schedule</span>
                      <strong>{r.name || "Next period"}</strong>: {ghs(r.amount)} a month, {span(r)}
                      <button type="button" onClick={() => setModal({ type: "rate", period: r })} className="text-secondary hover:underline">
                        Edit
                      </button>
                      <button type="button" onClick={() => cancelRate(r)} className="text-error hover:underline">
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {past.length > 0 && (
                <details className="mt-3 font-body-sm text-body-sm text-on-surface-variant">
                  <summary className="cursor-pointer">Earlier periods ({past.length})</summary>
                  <ul className="mt-1 space-y-1 pl-5 list-disc">
                    {past.map((r) => (
                      <li key={r.id}>
                        {r.name || "Period"}: {ghs(r.amount)} a month, {span(r)}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5">
                {[
                  ["Members", stats.members],
                  ["Up to date", stats.upToDate],
                  ["Owing", stats.owing],
                  ["Collected this month", ghs(stats.collectedThisMonth)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="font-headline-sm text-headline-sm text-primary">{value}</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{label}</p>
                  </div>
                ))}
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-4">{ghs(stats.outstanding)} outstanding in total.</p>
            </>
          )}
        </section>

        <section className="bg-primary text-on-primary rounded-xl p-6 flex flex-col">
          <h3 className="font-headline-sm text-headline-sm mb-2">Membership rules</h3>
          <p className="font-body-sm text-body-sm text-on-primary/80 flex-1">
            Logins close <strong>{monthsLabel(settings.membershipMonths)}</strong> after a student enrolled, with a goodbye message. Students who still owe dues
            are reminded <strong>{settings.reminderDays.join(" and ")} days</strong> before.
          </p>
          <button
            type="button"
            onClick={() => setModal({ type: "rules" })}
            className="mt-4 self-start px-4 py-2 rounded-full bg-on-primary/10 hover:bg-on-primary/20 font-label-md text-label-md"
          >
            Change rules
          </button>
        </section>
      </div>

      <section className="bg-surface-container-lowest rounded-xl border border-surface-variant overflow-hidden">
        <div className="p-4 flex flex-col sm:flex-row gap-3 border-b border-surface-variant">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
            <input type="search" aria-label="Search members by name, student ID or email" className={`${input} pl-10`} placeholder="Search by name, student ID or email" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className={`${input} sm:w-48`} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Show">
            <option value="ALL">All members</option>
            <option value="OWING">Owing dues</option>
            <option value="UPTODATE">Up to date</option>
            <option value="ALUMNI">Former members</option>
          </select>
        </div>
        {rows.length === 0 ? (
          <p className="p-6 text-center text-on-surface-variant">{data.rows.length ? "No students match." : "No approved students yet."}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body-sm text-body-sm">
              <thead className="bg-surface-container-low text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3 font-label-md">Student</th>
                  <th className="px-4 py-3 font-label-md">Dues</th>
                  <th className="px-4 py-3 font-label-md">Paid in total</th>
                  <th className="px-4 py-3 font-label-md">Membership ends</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-variant">
                {rows.map((r) => {
                  const st = standing(r.ledger);
                  return (
                    <tr key={r.id}>
                      <td className="px-4 py-3">
                        <p className="text-primary font-semibold">{r.name}</p>
                        <p className="text-on-surface-variant">{[r.studentId, r.level].filter(Boolean).join(" · ") || r.email}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className={`font-semibold ${st.tone}`}>{st.text}</p>
                        {st.sub && <p className="text-on-surface-variant">{st.sub}</p>}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{ghs(r.ledger.paid)}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button type="button" onClick={() => setModal({ type: "membership", row: r })} className="text-left hover:underline">
                          {r.status === "ALUMNI" ? (
                            <span className="text-on-surface-variant">Ended</span>
                          ) : r.membershipEndsAt ? (
                            fmtDate(r.membershipEndsAt)
                          ) : (
                            <span className="text-secondary">Add enrollment</span>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {rates.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setModal({ type: "payment", row: r })}
                            className="px-3 py-1.5 rounded-full border border-outline-variant text-primary font-label-md text-label-md whitespace-nowrap"
                          >
                            Record payment
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal?.type === "rate" && <PeriodModal period={modal.period} last={rates[rates.length - 1]} onClose={() => setModal(null)} onDone={done} />}
      {modal?.type === "payment" && <PaymentModal row={modal.row} onClose={() => setModal(null)} onDone={done} />}
      {modal?.type === "membership" && <MembershipModal row={modal.row} settings={settings} onClose={() => setModal(null)} onDone={done} />}
      {modal?.type === "rules" && <RulesModal settings={settings} onClose={() => setModal(null)} onDone={done} />}
    </div>
  );
}

// Add a dues period, or change one. Once a period has started only its name and last
// month can change, so months already charged keep their amount.
function PeriodModal({ period, last, onClose, onDone }) {
  const now = new Date();
  const thisMonth = ym(now);
  const after = (d, n) => ym(new Date(Date.UTC(new Date(d).getUTCFullYear(), new Date(d).getUTCMonth() + n, 1)));
  // A new period starts after the last one ends (or this month); a semester is usually 4 months.
  const suggestStart = last?.endsOn && after(last.endsOn, 1) > thisMonth ? after(last.endsOn, 1) : thisMonth;
  const locked = period ? started(period) : false;
  const [name, setName] = useState(period?.name || "");
  const [amount, setAmount] = useState(period ? String(period.amount) : last ? String(last.amount) : "");
  const [startsOn, setStartsOn] = useState(period ? ym(period.startsOn) : suggestStart);
  const [endsOn, setEndsOn] = useState(period?.endsOn ? ym(period.endsOn) : period ? "" : after(`${suggestStart}-01T00:00:00Z`, 3));
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const months = startsOn && endsOn && endsOn >= startsOn ? (Number(endsOn.slice(0, 4)) - Number(startsOn.slice(0, 4))) * 12 + Number(endsOn.slice(5)) - Number(startsOn.slice(5)) + 1 : 0;
  return (
    <Modal title={period ? `Change ${period.name || "period"}` : "Add dues period"} onClose={onClose}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          setErrors({});
          try {
            const body = locked ? { name, endsOn } : { name, amount, startsOn, endsOn };
            await send(period ? `/api/admin/dues/rates/${period.id}` : "/api/admin/dues/rates", period ? "PATCH" : "POST", body);
            onDone(period ? `${name} updated.` : `${name} added: ${ghs(amount)} a month, ${months} month${months === 1 ? "" : "s"}.`);
          } catch (err) {
            setErrors(err.fields || {});
            setError(err.message);
            setBusy(false);
          }
        }}
      >
        <div>
          <label className="block font-label-md text-label-md mb-1" htmlFor="period-name">
            Name
          </label>
          <input
            id="period-name"
            className={input}
            placeholder="e.g. First semester 2026/27"
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          {errors.name && <p className="text-error text-body-sm mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block font-label-md text-label-md mb-1" htmlFor="rate-amount">
            Dues per month (GHS)
          </label>
          <input
            id="rate-amount"
            type="number"
            min="1"
            step="0.01"
            inputMode="decimal"
            className={`${input} disabled:opacity-60`}
            value={amount}
            disabled={locked}
            onChange={(e) => setAmount(e.target.value)}
          />
          {errors.amount && <p className="text-error text-body-sm mt-1">{errors.amount}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-label-md text-label-md mb-1" htmlFor="rate-start">
              First month
            </label>
            {locked ? (
              <p className={`${input} opacity-60`}>{fmtMonth(period.startsOn)}</p>
            ) : (
              <MonthPicker id="rate-start" max="2099-12" inputClassName={`${input} w-full`} value={startsOn} onChange={setStartsOn} />
            )}
            {errors.startsOn && <p className="text-error text-body-sm mt-1">{errors.startsOn}</p>}
          </div>
          <div>
            <label className="block font-label-md text-label-md mb-1" htmlFor="rate-end">
              Last month (vacation)
            </label>
            <MonthPicker id="rate-end" min={startsOn || undefined} max="2099-12" inputClassName={`${input} w-full`} value={endsOn} onChange={setEndsOn} />
            {errors.endsOn && <p className="text-error text-body-sm mt-1">{errors.endsOn}</p>}
          </div>
        </div>
        <p className="text-body-sm text-on-surface-variant">
          {months > 0 && Number(amount) > 0 ? `${months} month${months === 1 ? "" : "s"} × ${ghs(amount)} = ${ghs(months * Number(amount))} for the period. ` : ""}
          {locked
            ? "This period has started, so its amount and first month are fixed. You can still move the last month if the vacation date changes."
            : "Members owe this every month of the period (from the month they joined, if later). Months between periods are not charged."}
        </p>
        {error && (
          <p className="text-error text-body-sm" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="w-full bg-primary text-on-primary py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60">
          {busy ? "Saving…" : "Save"}
        </button>
      </form>
    </Modal>
  );
}

function PaymentModal({ row, onClose, onDone }) {
  const l = row.ledger;
  const [amount, setAmount] = useState(String(l.balance > 0 ? l.balance : l.rate || ""));
  const [extraAs, setExtraAs] = useState("ahead");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const extra = Math.round((Number(amount) - Math.max(0, l.balance)) * 100) / 100;
  return (
    <Modal title="Record a payment" onClose={onClose}>
      <p className="font-body-md text-body-md text-on-surface">
        {row.name}{" "}
        {l.balance > 0 ? (
          <>
            owes <strong>{ghs(l.balance)}</strong>.
          </>
        ) : (
          <>is up to date{l.paidThrough ? ` (paid to ${fmtMonth(l.paidThrough)})` : ""}.</>
        )}
      </p>
      <form
        noValidate
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            const gift = extra > 0 && extraAs === "gift";
            await send("/api/admin/dues/payments", "POST", { userId: row.id, amount, extra: extraAs });
            onDone(gift ? `Recorded ${ghs(amount)} from ${row.name}, including a ${ghs(extra)} gift.` : `Recorded ${ghs(amount)} from ${row.name}.`);
          } catch (err) {
            setError(err.message);
            setBusy(false);
          }
        }}
      >
        <div>
          <label className="block font-label-md text-label-md mb-1" htmlFor="pay-amount">
            Amount received (GHS)
          </label>
          <input
            id="pay-amount"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            className={input}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
          />
          <p className="text-[12px] text-on-surface-variant mt-1">Any amount is fine.</p>
        </div>
        {extra > 0 && (
          <fieldset className="rounded-lg border border-outline-variant p-3 space-y-2">
            <legend className="px-1 font-label-md text-label-md">The extra {ghs(extra)} is…</legend>
            {[
              ["ahead", "Paid ahead", "Counts towards their coming months."],
              ["gift", "A gift to the society", "Listed privately under Donations; not counted as dues."],
            ].map(([value, label, hint]) => (
              <label key={value} className="flex items-start gap-2 cursor-pointer text-body-sm">
                <input type="radio" name="extra" checked={extraAs === value} onChange={() => setExtraAs(value)} className="mt-1 accent-primary" />
                <span>
                  <span className="block text-on-surface">{label}</span>
                  <span className="block text-on-surface-variant">{hint}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
        {error && (
          <p className="text-error text-body-sm" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="w-full bg-primary text-on-primary py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60">
          {busy ? "Saving…" : "Record payment"}
        </button>
      </form>
    </Modal>
  );
}

function MembershipModal({ row, settings, onClose, onDone }) {
  const [enrolled, setEnrolled] = useState(row.enrolledAt ? row.enrolledAt.slice(0, 7) : "");
  const [endsAt, setEndsAt] = useState(row.membershipEndsAt ? row.membershipEndsAt.slice(0, 10) : "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const thisMonth = new Date().toISOString().slice(0, 7);

  async function save(body, message) {
    setBusy(true);
    setError("");
    try {
      const r = await send(`/api/admin/students/${row.id}/membership`, "PATCH", body);
      onDone(
        `${row.name}: ${message} ${fmtDate(r.membershipEndsAt)}.${r.status === "APPROVED" && row.status === "ALUMNI" ? " Their login is open again." : ""}`,
      );
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={`Membership: ${row.name}`} onClose={onClose}>
      {row.status === "ALUMNI" && (
        <p className="text-body-sm bg-surface-container-low rounded-lg p-3">
          Their membership has ended and they can no longer log in. Set a later end date to reopen it.
        </p>
      )}
      <div className="space-y-2">
        <label className="block font-label-md text-label-md" htmlFor="m-enrolled">
          Enrolled at GCTU
        </label>
        <div className="flex gap-2 items-start">
          <MonthPicker id="m-enrolled" max={thisMonth} className="flex-1" inputClassName={`${input} w-full`} value={enrolled} onChange={setEnrolled} />
          <button
            type="button"
            disabled={busy || !enrolled}
            onClick={() => save({ enrolledAt: enrolled }, "membership now ends")}
            className="px-4 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md disabled:opacity-50 whitespace-nowrap"
          >
            Save
          </button>
        </div>
        <p className="text-[12px] text-on-surface-variant">The end date is worked out as {monthsLabel(settings.membershipMonths)} after this month.</p>
      </div>
      <div className="space-y-2 pt-2 border-t border-surface-variant">
        <label className="block font-label-md text-label-md" htmlFor="m-ends">
          Or set the end date by hand
        </label>
        <div className="flex gap-2">
          <input id="m-ends" type="date" className={input} value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
          <button
            type="button"
            disabled={busy || !endsAt}
            onClick={() => save({ membershipEndsAt: endsAt }, "membership ends")}
            className="px-4 rounded-full border border-primary text-primary font-label-md text-label-md disabled:opacity-50 whitespace-nowrap"
          >
            Set date
          </button>
        </div>
        <p className="text-[12px] text-on-surface-variant">
          For example when a student needs more time to finish. Dates set by hand are kept if the rules change.
        </p>
      </div>
      {error && (
        <p className="text-error text-body-sm" role="alert">
          {error}
        </p>
      )}
    </Modal>
  );
}

function RulesModal({ settings, onClose, onDone }) {
  const [years, setYears] = useState(String(Math.floor(settings.membershipMonths / 12)));
  const [months, setMonths] = useState(String(settings.membershipMonths % 12));
  const [days, setDays] = useState(settings.reminderDays.join(", "));
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Modal title="Membership rules" onClose={onClose}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          setErrors({});
          try {
            const r = await send("/api/admin/dues/settings", "PUT", {
              membershipMonths: Number(years) * 12 + Number(months),
              reminderDays: days
                .split(",")
                .map((d) => Number(d.trim()))
                .filter(Boolean),
            });
            onDone(`Membership rules saved.${r.moved ? ` ${r.moved} end date${r.moved === 1 ? "" : "s"} updated.` : ""}`);
          } catch (err) {
            setErrors(err.fields || {});
            setError(err.message);
            setBusy(false);
          }
        }}
      >
        <div>
          <p className="font-label-md text-label-md mb-1">Logins close after</p>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center gap-2">
              <input type="number" min="1" max="10" className={input} value={years} onChange={(e) => setYears(e.target.value)} aria-label="Years" /> years
            </label>
            <label className="flex items-center gap-2">
              <input type="number" min="0" max="11" className={input} value={months} onChange={(e) => setMonths(e.target.value)} aria-label="Months" /> months
            </label>
          </div>
          {errors.membershipMonths && <p className="text-error text-body-sm mt-1">{errors.membershipMonths}</p>}
          <p className="text-[12px] text-on-surface-variant mt-1">Counted from the month the student enrolled at GCTU.</p>
        </div>
        <div>
          <label className="block font-label-md text-label-md mb-1" htmlFor="r-days">
            Remind students with unpaid dues (days before)
          </label>
          <input id="r-days" className={input} value={days} onChange={(e) => setDays(e.target.value)} placeholder="60, 14" />
          {errors.reminderDays && <p className="text-error text-body-sm mt-1">{errors.reminderDays}</p>}
          <p className="text-[12px] text-on-surface-variant mt-1">Each reminder goes by email, and by SMS if they gave a phone number.</p>
        </div>
        {error && (
          <p className="text-error text-body-sm" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="w-full bg-primary text-on-primary py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60">
          {busy ? "Saving…" : "Save rules"}
        </button>
      </form>
    </Modal>
  );
}
