"use client";

import { useEffect, useMemo, useState } from "react";
import AdminPageHeader from "@/components/records/AdminPageHeader";
import RecordDialog from "@/components/records/RecordDialog";
import FieldInput from "@/components/content/FieldInput";
import ImageField from "@/components/content/ImageField";
import ExecutiveCard from "@/components/content-views/parts/ExecutiveCard";
import { EXECUTIVE_FIELDS, editorFields, validateRecord } from "@/lib/content/recordSpecs";
import { thumbnailUrl } from "@/lib/content/images";
import { leave } from "@/lib/leave";

const EMPTY = { name: "", position: "", quote: "", photoUrl: "" };
const pick = (exec) => ({ name: exec.name || "", position: exec.position || "", quote: exec.quote || "", photoUrl: exec.photoUrl || "" });

export default function Page() {
  const [executives, setExecutives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [editing, setEditing] = useState(null); // { id?: string, original, values }
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/admin/executives");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setExecutives(data.executives || []);
    } catch {
      setListError("Couldn't load the executives. Please reload the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function open(exec) {
    const original = exec ? pick(exec) : EMPTY;
    setEditing({ id: exec?.id, original, values: original });
    setErrors({});
    setSaveError("");
  }

  const fields = useMemo(
    () => (editing ? editorFields(EXECUTIVE_FIELDS, editing.original, { isNew: !editing.id, multiline: ["quote"] }) : {}),
    [editing?.id, editing?.original] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const dirty = editing && JSON.stringify(editing.values) !== JSON.stringify(editing.original);

  function set(name, value) {
    setEditing((e) => ({ ...e, values: { ...e.values, [name]: value } }));
    setErrors((errs) => ({ ...errs, [name]: undefined }));
  }

  async function save() {
    const errs = validateRecord(EXECUTIVE_FIELDS, editing.values);
    setErrors(errs);
    if (Object.keys(errs).length) return setSaveError("Please fix the highlighted fields.");
    setSaving(true);
    setSaveError("");
    try {
      const res = await fetch(editing.id ? `/api/admin/executives/${editing.id}` : "/api/admin/executives", {
        method: editing.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing.values),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrors(data.errors || {});
        throw new Error(data.error || "Couldn't save.");
      }
      setEditing(null);
      load();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(exec) {
    if (!confirm(`Remove ${exec.name} (${exec.position}) from the About page?`)) return;
    const gone = leave(exec.id, () => setExecutives((list) => list.filter((e) => e.id !== exec.id))); // optimistic; load() restores it on failure
    const res = await fetch(`/api/admin/executives/${exec.id}`, { method: "DELETE" }).catch(() => null);
    await gone;
    if (!res?.ok) setListError((await res?.json().catch(() => ({})))?.error || "Couldn't remove. Please try again.");
    load();
  }

  async function move(index, delta) {
    const next = [...executives];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    setExecutives(next);
    setListError("");
    const res = await fetch("/api/admin/executives", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: next.map((e) => e.id) }),
    });
    if (!res.ok) {
      setListError((await res.json().catch(() => ({}))).error || "Couldn't save the new order.");
      load();
    }
  }

  const v = editing?.values;

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <AdminPageHeader
        title="Executives"
        description="The leadership team on the About Us page, shown in this order. Use the arrows to reorder; changes appear on the site right away."
        action={
          <button type="button" onClick={() => open(null)} className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-full font-label-md text-label-md">
            <span className="material-symbols-outlined text-[20px]">person_add</span>
            Add executive
          </button>
        }
      />

      {listError && <p className="text-error font-body-sm text-body-sm mb-4" role="alert">{listError}</p>}

      {loading ? (
        <p className="text-on-surface-variant">Loading…</p>
      ) : executives.length === 0 ? (
        <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-stack-lg text-center text-on-surface-variant">
          <span className="material-symbols-outlined text-4xl text-outline mb-2 block">groups</span>
          No executives yet. Add the first one and they'll appear on the About Us page.
        </div>
      ) : (
        <ol className="space-y-2 max-w-3xl">
          {executives.map((exec, i) => (
            <li key={exec.id} data-leave={exec.id} className="bg-surface-container-lowest border border-surface-variant rounded-xl p-3 flex items-center gap-3">
              <span className="w-6 text-center font-label-md text-label-md text-outline">{i + 1}</span>
              <div className="w-14 h-14 rounded-lg overflow-hidden bg-surface-variant shrink-0 flex items-center justify-center">
                {exec.photoUrl ? (
                  <img loading="lazy" decoding="async" src={thumbnailUrl(exec.photoUrl, 112)} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-outline">person</span>
                )}
              </div>
              <button type="button" onClick={() => open(exec)} className="flex-1 min-w-0 text-left">
                <span className="block font-body-md text-body-md text-primary font-semibold truncate">{exec.name}</span>
                <span className="block font-body-sm text-body-sm text-secondary truncate">{exec.position}</span>
              </button>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="w-9 h-9 rounded-full hover:bg-surface-container disabled:opacity-30" aria-label={`Move ${exec.name} up`}>
                  <span className="material-symbols-outlined">arrow_upward</span>
                </button>
                <button
                  type="button"
                  disabled={i === executives.length - 1}
                  onClick={() => move(i, 1)}
                  className="w-9 h-9 rounded-full hover:bg-surface-container disabled:opacity-30"
                  aria-label={`Move ${exec.name} down`}
                >
                  <span className="material-symbols-outlined">arrow_downward</span>
                </button>
                <button type="button" onClick={() => open(exec)} className="w-9 h-9 rounded-full hover:bg-surface-container" aria-label={`Edit ${exec.name}`}>
                  <span className="material-symbols-outlined">edit</span>
                </button>
                <button type="button" onClick={() => remove(exec)} className="w-9 h-9 rounded-full hover:bg-error-container text-error" aria-label={`Remove ${exec.name}`}>
                  <span className="material-symbols-outlined">delete</span>
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <RecordDialog
        open={Boolean(editing)}
        title={editing?.id ? `Edit ${editing.original.name}` : "Add executive"}
        onClose={() => setEditing(null)}
        dirty={dirty}
        error={saveError}
        previewNote="How this card will look on the About Us page."
        preview={
          v && (
            <div className="max-w-xs">
              <ExecutiveCard exec={{ ...v, name: v.name || "Name", position: v.position || "Position" }} />
            </div>
          )
        }
        actions={
          <button
            type="button"
            onClick={save}
            disabled={saving || (editing?.id && !dirty)}
            className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md disabled:opacity-50"
          >
            {saving ? "Saving…" : editing?.id ? "Save changes" : "Add to About page"}
          </button>
        }
      >
        {v && (
          <>
            <FieldInput field={fields.name} value={v.name} error={errors.name} onChange={(x) => set("name", x)} />
            <FieldInput field={{ ...fields.position, hint: "e.g. President, Secretary, Financial Secretary" }} value={v.position} error={errors.position} onChange={(x) => set("position", x)} />
            <ImageField field={fields.photoUrl} value={v.photoUrl} error={errors.photoUrl} onChange={(x) => set("photoUrl", x)} />
            <FieldInput field={{ ...fields.quote, hint: "A short line in their own words." }} value={v.quote} error={errors.quote} onChange={(x) => set("quote", x)} />
          </>
        )}
      </RecordDialog>
    </div>
  );
}
