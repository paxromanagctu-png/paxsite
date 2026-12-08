"use client";

import { useEffect, useMemo, useState } from "react";
import AdminPageHeader from "@/components/records/AdminPageHeader";
import RecordDialog from "@/components/records/RecordDialog";
import FieldInput from "@/components/content/FieldInput";
import ImageField from "@/components/content/ImageField";
import ExecutiveCard from "@/components/content-views/parts/ExecutiveCard";
import PersonCard from "@/components/content-views/parts/PersonCard";
import { PERSON_FIELDS, PERSON_GROUPS, compareTerms, editorFields, validateRecord } from "@/lib/content/recordSpecs";
import { thumbnailUrl } from "@/lib/content/images";
import { leave } from "@/lib/leave";

const GROUP_KEYS = Object.keys(PERSON_GROUPS);
const pick = (p) => ({ group: p.group, name: p.name || "", role: p.role || "", term: p.term || "", bio: p.bio || "", photoUrl: p.photoUrl || "" });
const iconBtn = "w-9 h-9 rounded-full hover:bg-surface-container disabled:opacity-30 flex items-center justify-center";

// Past executives sort by term (newest first); every list then follows the chosen order.
function sortList(list, byTerm) {
  return [...list].sort((a, b) => (byTerm ? compareTerms(a.term, b.term) : 0) || a.displayOrder - b.displayOrder);
}

export default function Page() {
  const [people, setPeople] = useState([]);
  const [tab, setTab] = useState("PATRON");
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [editing, setEditing] = useState(null); // { id?, original, values }
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/admin/people");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPeople(data.people || []);
    } catch {
      setListError("Couldn't load the list. Please reload the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const inTab = useMemo(() => sortList(people.filter((p) => p.group === tab), tab === "PAST_EXECUTIVE"), [people, tab]);
  // Past executives are listed by term; other groups are one list.
  const lists = useMemo(() => {
    if (tab !== "PAST_EXECUTIVE") return [{ term: null, people: inTab }];
    const byTerm = new Map();
    for (const p of inTab) byTerm.set(p.term || "", [...(byTerm.get(p.term || "") || []), p]);
    return [...byTerm].map(([term, list]) => ({ term, people: list }));
  }, [inTab, tab]);
  const terms = useMemo(
    () => [...new Set(people.filter((p) => p.group === "PAST_EXECUTIVE" && p.term).map((p) => p.term))].sort(compareTerms),
    [people]
  );

  function open(person, preset = {}) {
    const original = person ? pick(person) : { ...pick({ group: tab }), ...preset };
    setEditing({ id: person?.id, original, values: original });
    setErrors({});
    setSaveError("");
  }

  const v = editing?.values;
  const group = v ? PERSON_GROUPS[v.group] : null;
  const fields = useMemo(
    () => (editing ? editorFields(PERSON_FIELDS, editing.original, { isNew: !editing.id, multiline: ["bio"] }) : {}),
    [editing?.id, editing?.original] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const dirty = editing && JSON.stringify(editing.values) !== JSON.stringify(editing.original);

  function set(name, value) {
    setEditing((e) => ({ ...e, values: { ...e.values, [name]: value } }));
    setErrors((errs) => ({ ...errs, [name]: undefined }));
  }

  async function save() {
    const errs = validateRecord(PERSON_FIELDS, v);
    if (group.termRequired && !v.term.trim()) errs.term = "Add the term they served, e.g. 2022/2023.";
    setErrors(errs);
    if (Object.keys(errs).length) return setSaveError("Please fix the highlighted fields.");
    setSaving(true);
    setSaveError("");
    try {
      const res = await fetch(editing.id ? `/api/admin/people/${editing.id}` : "/api/admin/people", {
        method: editing.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors || {});
        throw new Error(data.error || "Couldn't save.");
      }
      setTab(v.group);
      setEditing(null);
      load();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(person) {
    if (!confirm(`Remove ${person.name} (${person.role}) from ${PERSON_GROUPS[person.group].where}?`)) return;
    setListError("");
    const gone = leave(person.id, () => setPeople((all) => all.filter((p) => p.id !== person.id))); // optimistic; load() restores it on failure
    const res = await fetch(`/api/admin/people/${person.id}`, { method: "DELETE" }).catch(() => null);
    await gone;
    if (!res?.ok) setListError((await res?.json().catch(() => ({})))?.error || "Couldn't remove. Please try again.");
    load();
  }

  async function move(list, index, delta) {
    const next = [...list];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    const order = Object.fromEntries(next.map((p, i) => [p.id, i]));
    setPeople((all) => all.map((p) => (p.id in order ? { ...p, displayOrder: order[p.id] } : p)));
    setListError("");
    const res = await fetch("/api/admin/people", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: next.map((p) => p.id) }),
    });
    if (!res.ok) {
      setListError((await res.json().catch(() => ({}))).error || "Couldn't save the new order.");
      load();
    }
  }

  const g = PERSON_GROUPS[tab];
  const previewPerson = v && { ...v, name: v.name || "Name", role: v.role || "Role" };

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <AdminPageHeader
        title="People of the Society"
        description="Patrons, past executives and other key people, with their photos and roles. Current executives are managed under Executives."
      />

      <div className="flex flex-wrap gap-2 mb-stack-md" role="tablist">
        {GROUP_KEYS.map((key) => {
          const count = people.filter((p) => p.group === key).length;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-label-md text-label-md transition-colors ${
                tab === key ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{PERSON_GROUPS[key].icon}</span>
              {PERSON_GROUPS[key].label} ({count})
            </button>
          );
        })}
      </div>

      <div className="max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Shown on {g.where}
            {tab === "PAST_EXECUTIVE" ? ", newest term first." : ", in this order. Use the arrows to reorder."}
          </p>
          <button type="button" onClick={() => open(null)} className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-full font-label-md text-label-md">
            <span className="material-symbols-outlined text-[20px]">person_add</span>
            Add {g.one}
          </button>
        </div>

        {listError && <p className="text-error font-body-sm text-body-sm mb-4" role="alert">{listError}</p>}

        {loading ? (
          <p className="text-on-surface-variant">Loading…</p>
        ) : inTab.length === 0 ? (
          <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-stack-lg text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl text-outline mb-2 block">{g.icon}</span>
            No {g.label.toLowerCase()} yet. {tab === "PAST_EXECUTIVE" ? "The Past Executives page shows a friendly message until you add some." : "This section stays hidden on the site until you add someone."}
          </div>
        ) : (
          <div className="space-y-stack-md">
            {lists.map(({ term, people: list }) => (
              <section key={term ?? "all"}>
                {term !== null && (
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <h3 className="font-headline-sm text-headline-sm text-primary">{term || "No term"}</h3>
                    <button type="button" onClick={() => open(null, { term })} className="text-primary hover:text-secondary font-label-md text-label-md inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[18px]">add</span> Add to {term}
                    </button>
                  </div>
                )}
                <ol className="space-y-2">
                  {list.map((p, i) => (
                    <li key={p.id} data-leave={p.id} className="bg-surface-container-lowest border border-surface-variant rounded-xl p-3 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-variant shrink-0 flex items-center justify-center">
                        {p.photoUrl ? <img loading="lazy" decoding="async" src={thumbnailUrl(p.photoUrl, 96)} alt="" className="w-full h-full object-cover" /> : <span className="material-symbols-outlined text-outline">person</span>}
                      </div>
                      <button type="button" onClick={() => open(p)} className="flex-1 min-w-0 text-left">
                        <span className="block font-body-md text-body-md text-primary font-semibold truncate">{p.name}</span>
                        <span className="block font-body-sm text-body-sm text-secondary truncate">
                          {p.role}
                          {p.term && tab !== "PAST_EXECUTIVE" ? ` · ${p.term}` : ""}
                        </span>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button type="button" disabled={i === 0} onClick={() => move(list, i, -1)} className={iconBtn} aria-label={`Move ${p.name} up`}>
                          <span className="material-symbols-outlined">arrow_upward</span>
                        </button>
                        <button type="button" disabled={i === list.length - 1} onClick={() => move(list, i, 1)} className={iconBtn} aria-label={`Move ${p.name} down`}>
                          <span className="material-symbols-outlined">arrow_downward</span>
                        </button>
                        <button type="button" onClick={() => open(p)} className={iconBtn} aria-label={`Edit ${p.name}`}>
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button type="button" onClick={() => remove(p)} className={`${iconBtn} hover:bg-error-container text-error`} aria-label={`Remove ${p.name}`}>
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        )}
      </div>

      <RecordDialog
        open={Boolean(editing)}
        title={editing?.id ? `Edit ${editing.original.name}` : `Add ${group?.one || "person"}`}
        onClose={() => setEditing(null)}
        dirty={dirty}
        error={saveError}
        previewNote={group && `How they will appear on ${group.where}.`}
        preview={
          v &&
          (v.group === "PAST_EXECUTIVE" ? (
            <div className="max-w-sm">
              <p className="font-headline-sm text-headline-sm text-primary mb-2">{v.term || "Term"}</p>
              <PersonCard person={previewPerson} />
            </div>
          ) : (
            <div className="max-w-xs">
              <ExecutiveCard exec={{ name: previewPerson.name, position: v.term ? `${previewPerson.role} · ${v.term}` : previewPerson.role, photoUrl: v.photoUrl, quote: v.bio }} />
            </div>
          ))
        }
        actions={
          <button
            type="button"
            onClick={save}
            disabled={saving || (editing?.id && !dirty)}
            className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md disabled:opacity-50"
          >
            {saving ? "Saving…" : editing?.id ? "Save changes" : "Add to site"}
          </button>
        }
      >
        {v && (
          <>
            <div className="space-y-1.5">
              <label htmlFor="person-group" className="font-label-md text-label-md text-on-surface">Group</label>
              <select
                id="person-group"
                value={v.group}
                onChange={(e) => set("group", e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body-md text-body-md"
              >
                {GROUP_KEYS.map((key) => (
                  <option key={key} value={key}>{PERSON_GROUPS[key].label}</option>
                ))}
              </select>
            </div>
            <FieldInput field={fields.name} value={v.name} error={errors.name} onChange={(x) => set("name", x)} />
            <FieldInput field={{ ...fields.role, hint: group.rolePlaceholder }} value={v.role} error={errors.role} onChange={(x) => set("role", x)} />
            <div className="space-y-2">
              <FieldInput
                field={{
                  ...fields.term,
                  label: group.termRequired ? "Term" : "Years",
                  optional: !group.termRequired,
                  hint: group.termRequired ? "e.g. 2022/2023. People with the same term are listed together." : "e.g. Since 2015. Leave empty to hide.",
                }}
                value={v.term}
                error={errors.term}
                onChange={(x) => set("term", x)}
              />
              {group.termRequired && terms.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {terms.slice(0, 8).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => set("term", t)}
                      className={`px-3 py-1 rounded-full text-[12px] font-label-md border ${v.term === t ? "bg-primary text-on-primary border-primary" : "border-outline-variant text-on-surface-variant hover:bg-surface-container"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <ImageField field={fields.photoUrl} value={v.photoUrl} error={errors.photoUrl} onChange={(x) => set("photoUrl", x)} />
            <FieldInput field={{ ...fields.bio, hint: "Optional: a short line about them or in their own words." }} value={v.bio} error={errors.bio} onChange={(x) => set("bio", x)} />
          </>
        )}
      </RecordDialog>
    </div>
  );
}
