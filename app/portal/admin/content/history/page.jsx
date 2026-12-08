"use client";

import { useEffect, useMemo, useState } from "react";
import AdminPageHeader from "@/components/records/AdminPageHeader";
import RecordDialog from "@/components/records/RecordDialog";
import FieldInput from "@/components/content/FieldInput";
import ImageField from "@/components/content/ImageField";
import TimelineEntry from "@/components/content-views/parts/TimelineEntry";
import { HISTORY_FIELDS, editorFields, validateRecord } from "@/lib/content/recordSpecs";
import { thumbnailUrl } from "@/lib/content/images";

const EMPTY = { year: "", title: "", body: "", submittedBy: "", photoUrl: "" };
const pick = (e) => ({ year: e.year || "", title: e.title || "", body: e.body || "", submittedBy: e.submittedBy || "", photoUrl: e.photoUrl || "" });
const HINTS = {
  year: "e.g. 2008, or 2010–2012",
  body: "Press Enter for a new paragraph.",
  submittedBy: "Shown as “— Name” under the story. Leave empty for society milestones.",
};

export default function Page() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [editing, setEditing] = useState(null); // { id?, status?, original, values }
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/admin/history");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setEntries(data.entries || []);
    } catch {
      setListError("Couldn't load the timeline. Please reload the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const pending = entries.filter((e) => e.status === "PENDING");
  const published = entries.filter((e) => e.status === "APPROVED");

  function open(entry) {
    const original = entry ? pick(entry) : EMPTY;
    setEditing({ id: entry?.id, status: entry?.status, original, values: original });
    setErrors({});
    setSaveError("");
  }

  const fields = useMemo(
    () => (editing ? editorFields(HISTORY_FIELDS, editing.original, { isNew: !editing.id, multiline: ["body"] }) : {}),
    [editing?.id, editing?.original] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const dirty = editing && JSON.stringify(editing.values) !== JSON.stringify(editing.original);

  function set(name, value) {
    setEditing((e) => ({ ...e, values: { ...e.values, [name]: value } }));
    setErrors((errs) => ({ ...errs, [name]: undefined }));
  }

  async function request(url, method, body) {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || "Something went wrong. Please try again.");
      err.fields = data.errors;
      throw err;
    }
    return data;
  }

  // status: undefined keeps the current status; "APPROVED" publishes.
  async function save(status) {
    const errs = validateRecord(HISTORY_FIELDS, editing.values);
    setErrors(errs);
    if (Object.keys(errs).length) return setSaveError("Please fix the highlighted fields.");
    setSaving(true);
    setSaveError("");
    try {
      if (editing.id) await request(`/api/admin/history/${editing.id}`, "PATCH", { ...editing.values, ...(status ? { status } : {}) });
      else await request("/api/admin/history", "POST", editing.values);
      setEditing(null);
      load();
    } catch (err) {
      setErrors(err.fields || {});
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(entry, status) {
    setListError("");
    try {
      await request(`/api/admin/history/${entry.id}`, "PATCH", { status });
    } catch (err) {
      setListError(err.message);
    }
    load();
  }

  async function remove(entry) {
    const what = entry.status === "PENDING" ? "this submission" : `“${entry.title}” from the timeline`;
    if (!confirm(`Delete ${what}? This can't be undone.`)) return;
    setListError("");
    try {
      await request(`/api/admin/history/${entry.id}`, "DELETE");
    } catch (err) {
      setListError(err.message);
    }
    load();
  }

  // Preview the entry where it will sit on the timeline (entries are sorted by year).
  const v = editing?.values;
  const previewIndex = useMemo(() => {
    if (!v) return 0;
    const others = published.filter((e) => e.id !== editing.id);
    const i = others.findIndex((e) => e.year > v.year);
    return i === -1 ? others.length : i;
  }, [v?.year, editing?.id, published]); // eslint-disable-line react-hooks/exhaustive-deps

  const isPending = editing?.status === "PENDING";
  const primaryBtn = "px-6 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md disabled:opacity-50";

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <AdminPageHeader
        title="History Timeline"
        description="Milestones on the Our History page, sorted by year. Stories shared by alumni wait here for review and only appear once you publish them."
        action={
          <button type="button" onClick={() => open(null)} className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-full font-label-md text-label-md">
            <span className="material-symbols-outlined text-[20px]">add</span>
            Add milestone
          </button>
        }
      />

      {listError && <p className="text-error font-body-sm text-body-sm mb-4" role="alert">{listError}</p>}

      {loading ? (
        <p className="text-on-surface-variant">Loading…</p>
      ) : (
        <div className="space-y-stack-lg max-w-4xl">
          <section>
            <h3 className="font-headline-sm text-headline-sm text-primary mb-1">Waiting for review ({pending.length})</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-3">Shared through the “Share your story” form. You can correct the wording before publishing.</p>
            {pending.length === 0 ? (
              <p className="bg-surface-container-lowest border border-surface-variant rounded-xl p-4 text-on-surface-variant font-body-sm text-body-sm">No stories waiting. You're all caught up.</p>
            ) : (
              <ul className="space-y-3">
                {pending.map((entry) => (
                  <li key={entry.id} className="bg-surface-container-lowest rounded-xl border border-secondary/40 p-4">
                    <p className="font-label-md text-label-md text-secondary uppercase">{entry.year}</p>
                    <p className="font-headline-sm text-headline-sm text-primary">{entry.title}</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-3 whitespace-pre-line">{entry.body}</p>
                    {entry.submittedBy && <p className="font-label-md text-label-md text-on-surface-variant mt-2">Shared by {entry.submittedBy}</p>}
                    <div className="flex flex-wrap gap-2 mt-3">
                      <button type="button" onClick={() => open(entry)} className="inline-flex items-center gap-1 bg-primary text-on-primary px-4 py-2 rounded-full font-label-md text-label-md">
                        <span className="material-symbols-outlined text-[18px]">rate_review</span> Review &amp; edit
                      </button>
                      <button type="button" onClick={() => setStatus(entry, "APPROVED")} className="px-4 py-2 rounded-full border border-outline-variant text-primary font-label-md text-label-md">
                        Publish as is
                      </button>
                      <button type="button" onClick={() => remove(entry)} className="px-4 py-2 rounded-full text-error hover:bg-error-container font-label-md text-label-md">
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h3 className="font-headline-sm text-headline-sm text-primary mb-3">On the timeline ({published.length})</h3>
            {published.length === 0 ? (
              <p className="bg-surface-container-lowest border border-surface-variant rounded-xl p-4 text-on-surface-variant font-body-sm text-body-sm">
                Nothing published yet. Add the first milestone above.
              </p>
            ) : (
              <ul className="space-y-2">
                {published.map((entry) => (
                  <li key={entry.id} className="bg-surface-container-lowest border border-surface-variant rounded-xl p-3 flex items-center gap-3">
                    <span className="w-16 shrink-0 font-headline-sm text-headline-sm text-secondary text-center">{entry.year}</span>
                    {entry.photoUrl && <img loading="lazy" decoding="async" src={thumbnailUrl(entry.photoUrl, 96)} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />}
                    <button type="button" onClick={() => open(entry)} className="flex-1 min-w-0 text-left">
                      <span className="block font-body-md text-body-md text-primary font-semibold truncate">{entry.title}</span>
                      <span className="block font-body-sm text-body-sm text-on-surface-variant truncate">{entry.body}</span>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => open(entry)} className="w-9 h-9 rounded-full hover:bg-surface-container" aria-label={`Edit ${entry.title}`}>
                        <span className="material-symbols-outlined">edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus(entry, "PENDING")}
                        className="w-9 h-9 rounded-full hover:bg-surface-container"
                        aria-label={`Hide ${entry.title}`}
                        title="Hide from the timeline (moves it back to review)"
                      >
                        <span className="material-symbols-outlined">visibility_off</span>
                      </button>
                      <button type="button" onClick={() => remove(entry)} className="w-9 h-9 rounded-full hover:bg-error-container text-error" aria-label={`Delete ${entry.title}`}>
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      <RecordDialog
        open={Boolean(editing)}
        title={!editing?.id ? "Add milestone" : isPending ? "Review shared story" : "Edit milestone"}
        onClose={() => setEditing(null)}
        dirty={dirty}
        error={saveError}
        previewNote={isPending ? "How it will look on the timeline once published." : "How it will look on the Our History timeline."}
        preview={
          v && (
            <div className="relative timeline-line pt-4 overflow-hidden">
              <TimelineEntry index={previewIndex} entry={{ ...v, year: v.year || "Year", title: v.title || "Title", body: v.body || "The story…" }} />
            </div>
          )
        }
        actions={
          !editing?.id ? (
            <button type="button" onClick={() => save()} disabled={saving} className={primaryBtn}>
              {saving ? "Saving…" : "Publish to timeline"}
            </button>
          ) : isPending ? (
            <>
              <button
                type="button"
                onClick={() => save()}
                disabled={saving || !dirty}
                className="px-5 py-2.5 rounded-full border border-outline-variant text-primary font-label-md text-label-md disabled:opacity-50"
              >
                Save, keep in review
              </button>
              <button type="button" onClick={() => save("APPROVED")} disabled={saving} className={primaryBtn}>
                {saving ? "Saving…" : "Publish"}
              </button>
            </>
          ) : (
            <button type="button" onClick={() => save()} disabled={saving || !dirty} className={primaryBtn}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          )
        }
      >
        {v &&
          ["year", "title", "body", "submittedBy"].map((name) => (
            <FieldInput key={name} field={{ ...fields[name], hint: HINTS[name] }} value={v[name]} error={errors[name]} onChange={(x) => set(name, x)} />
          ))}
        {v && <ImageField field={fields.photoUrl} value={v.photoUrl} error={errors.photoUrl} onChange={(x) => set("photoUrl", x)} />}
      </RecordDialog>
    </div>
  );
}
