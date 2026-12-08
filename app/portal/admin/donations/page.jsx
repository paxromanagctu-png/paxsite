"use client";

import { useEffect, useState } from "react";
import { PATRON_FIELDS, PATRON_TIERS, validateRecord } from "@/lib/content/recordSpecs";
import { leave } from "@/lib/leave";

const TIER_STYLES = {
  GOLD: "bg-secondary-fixed/30 text-on-secondary-fixed-variant",
  SILVER: "bg-surface-variant text-on-surface-variant",
  BRONZE: "bg-tertiary-fixed/40 text-on-tertiary-fixed-variant",
};
const tierName = (t) => t.charAt(0) + t.slice(1).toLowerCase();
const today = () => new Date().toISOString().slice(0, 10);
const ghs = (n) => `GHS ${Number(n).toLocaleString("en-GH", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const EMPTY_FORM = { displayName: "", amount: "", tier: "BRONZE", date: today(), showPublicly: true };
const input = "w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 font-body-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/30";

export default function Page() {
  const [patrons, setPatrons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [added, setAdded] = useState("");
  const [renaming, setRenaming] = useState(null); // { id, value }

  async function load() {
    try {
      const res = await fetch("/api/admin/patrons");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPatrons(data.patrons || []);
    } catch {
      setListError("Couldn't load patrons. Please reload the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function update(patron, changes) {
    setListError("");
    setPatrons((list) => list.map((p) => (p.id === patron.id ? { ...p, ...changes } : p)));
    const res = await fetch(`/api/admin/patrons/${patron.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setListError(Object.values(data.errors || {})[0] || data.error || "Couldn't save. Please try again.");
      load();
    }
  }

  function saveName() {
    if (!renaming) return; // Enter then blur both call this
    const { id, value } = renaming;
    const patron = patrons.find((p) => p.id === id);
    setRenaming(null);
    if (!patron || value.trim() === patron.displayName) return;
    if (!value.trim()) return setListError("A patron needs a name.");
    update(patron, { displayName: value.trim() });
  }

  async function remove(patron) {
    if (!confirm(`Delete the offline gift from ${patron.displayName} (${ghs(patron.amount)})? This can't be undone.`)) return;
    setListError("");
    const gone = leave(patron.id, () => setPatrons((list) => list.filter((p) => p.id !== patron.id))); // optimistic; load() restores it on failure
    const res = await fetch(`/api/admin/patrons/${patron.id}`, { method: "DELETE" }).catch(() => null);
    await gone;
    if (!res?.ok) setListError((await res?.json().catch(() => ({})))?.error || "Couldn't delete. Please try again.");
    load();
  }

  async function add(e) {
    e.preventDefault();
    const errs = validateRecord(PATRON_FIELDS, form);
    if (!(Number(form.amount) > 0)) errs.amount = "Enter the amount given in GHS.";
    setFormErrors(errs);
    setAdded("");
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/patrons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormErrors(data.errors || { form: data.error });
        return;
      }
      setAdded(`Recorded ${ghs(form.amount)} from ${form.displayName.trim()}.`);
      setForm({ ...EMPTY_FORM, date: today() });
      load();
    } catch {
      setFormErrors({ form: "Couldn't save. Please check your connection." });
    } finally {
      setSaving(false);
    }
  }

  const total = patrons.reduce((sum, p) => sum + p.amount, 0);
  const err = (name) => formErrors[name] && <p className="text-error font-body-sm text-body-sm mt-1">{formErrors[name]}</p>;

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <header className="mb-stack-lg">
        <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">Donations</h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-2xl">
          A private record of everyone who has given to the society. It isn't shown on the public site. Online gifts through Support Us appear
          automatically; record cash or bank gifts here.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-start">
        <form onSubmit={add} noValidate className="bg-surface-container-lowest rounded-xl p-6 border border-surface-variant space-y-4">
          <h3 className="font-headline-sm text-headline-sm text-primary">Record an offline gift</h3>
          <div>
            <label className="block font-label-md text-label-md text-on-surface mb-1" htmlFor="p-name">Name</label>
            <input id="p-name" className={input} maxLength={PATRON_FIELDS.displayName.max} value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
            {err("displayName")}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-1" htmlFor="p-amount">Amount (GHS)</label>
              <input id="p-amount" type="number" min="1" step="0.01" inputMode="decimal" className={input} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              {err("amount")}
            </div>
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-1" htmlFor="p-date">Date given</label>
              <input id="p-date" type="date" max={today()} className={input} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              {err("date")}
            </div>
          </div>
          <div>
            <label className="block font-label-md text-label-md text-on-surface mb-1" htmlFor="p-tier">Tier</label>
            <select id="p-tier" className={input} value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
              {PATRON_TIERS.map((t) => (
                <option key={t} value={t}>{tierName(t)}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface">
            <input type="checkbox" checked={!form.showPublicly} onChange={(e) => setForm({ ...form, showPublicly: !e.target.checked })} className="rounded" />
            They asked to stay anonymous
          </label>
          {err("form")}
          {added && <p className="text-primary font-body-sm text-body-sm" role="status">{added}</p>}
          <button type="submit" disabled={saving} className="w-full bg-primary text-on-primary py-2.5 rounded-full font-label-md text-label-md disabled:opacity-60">
            {saving ? "Saving…" : "Record gift"}
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          {!loading && patrons.length > 0 && (
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {patrons.length} gift{patrons.length === 1 ? "" : "s"} · {ghs(total)} in total
            </p>
          )}
          {listError && <p className="text-error font-body-sm text-body-sm" role="alert">{listError}</p>}
          {loading ? (
            <p className="text-on-surface-variant">Loading…</p>
          ) : patrons.length === 0 ? (
            <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-stack-lg text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl text-outline mb-2 block">volunteer_activism</span>
              No gifts recorded yet.
            </div>
          ) : (
            <ul className="space-y-2">
              {patrons.map((p) => (
                <li key={p.id} data-leave={p.id} className="bg-surface-container-lowest border border-surface-variant rounded-xl p-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="flex-1 min-w-[180px]">
                    {renaming?.id === p.id ? (
                      <input
                        autoFocus
                        className={input}
                        maxLength={PATRON_FIELDS.displayName.max}
                        value={renaming.value}
                        onChange={(e) => setRenaming({ id: p.id, value: e.target.value })}
                        onBlur={saveName}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveName();
                          if (e.key === "Escape") setRenaming(null);
                        }}
                        aria-label="Patron name"
                      />
                    ) : (
                      <button type="button" onClick={() => setRenaming({ id: p.id, value: p.displayName })} className="text-left group" title="Edit name">
                        <span className="font-body-md text-body-md text-primary font-semibold group-hover:underline">{p.displayName}</span>
                        <span className="material-symbols-outlined text-[16px] text-outline ml-1 align-middle opacity-0 group-hover:opacity-100">edit</span>
                      </button>
                    )}
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {ghs(p.amount)} · {new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} ·{" "}
                      {p.manual ? "Offline gift" : "Online (Paystack)"}
                      {!p.showPublicly && " · Anonymous"}
                    </p>
                  </div>
                  <select
                    value={p.tier}
                    onChange={(e) => update(p, { tier: e.target.value })}
                    className={`rounded-full border-0 py-1 pl-3 pr-8 font-label-md text-label-md ${TIER_STYLES[p.tier]}`}
                    aria-label={`Tier for ${p.displayName}`}
                  >
                    {PATRON_TIERS.map((t) => (
                      <option key={t} value={t}>{tierName(t)}</option>
                    ))}
                  </select>
                  <label className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
                    <input type="checkbox" checked={!p.showPublicly} onChange={(e) => update(p, { showPublicly: !e.target.checked })} className="rounded" />
                    Anonymous
                  </label>
                  {p.manual ? (
                    <button type="button" onClick={() => remove(p)} className="w-9 h-9 rounded-full hover:bg-error-container text-error" aria-label={`Delete gift from ${p.displayName}`}>
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  ) : (
                    <span className="w-9 h-9 flex items-center justify-center text-outline" title="Online payments stay in the records and can't be deleted.">
                      <span className="material-symbols-outlined">lock</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
