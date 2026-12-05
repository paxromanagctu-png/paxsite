"use client";

// Page-text editor: grouped fields on the left, live preview on the right.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FieldInput from "@/components/content/FieldInput";
import ImageField from "@/components/content/ImageField";
import PreviewPane from "@/components/content/PreviewPane";
import { getDefinition, allFields, defaultsFor } from "@/lib/content/definitions";
import { validateField } from "@/lib/content/validate";

export default function ContentEditor({ slug, initialOverrides, pageData = {} }) {
  const router = useRouter();
  const definition = getDefinition(slug);
  const fields = useMemo(() => allFields(definition), [definition]);
  const defaults = useMemo(() => defaultsFor(definition), [definition]);

  // Only keys the definition knows about; stale database keys are ignored.
  const merge = (overrides) => Object.fromEntries(Object.keys(defaults).map((k) => [k, overrides?.[k] ?? defaults[k]]));

  const [saved, setSaved] = useState(() => merge(initialOverrides));
  const [values, setValues] = useState(saved);
  const [status, setStatus] = useState(null); // { kind: "success" | "error", text }
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const previewRef = useRef(null);

  const errors = useMemo(() => {
    const out = {};
    for (const f of fields) {
      const e = validateField(f, values[f.key]);
      if (e) out[f.key] = e;
    }
    return { ...serverErrors, ...out };
  }, [fields, values, serverErrors]);

  const dirtyKeys = fields.filter((f) => values[f.key] !== saved[f.key]).map((f) => f.key);
  const dirty = dirtyKeys.length > 0;
  const hasErrors = Object.keys(errors).length > 0;
  const allOriginal = fields.every((f) => values[f.key] === f.default);

  // Warn before closing the tab with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function setValue(key, value) {
    setValues((v) => ({ ...v, [key]: value }));
    setStatus(null);
    if (serverErrors[key]) setServerErrors(({ [key]: _, ...rest }) => rest);
  }

  function onBack(e) {
    if (dirty && !window.confirm("You have unsaved changes. Leave without saving?")) e.preventDefault();
  }

  function resetAll() {
    if (!window.confirm(`Put every field on ${definition.title} back to its original wording? You can still review before saving.`)) return;
    setValues({ ...defaults });
    setStatus(null);
  }

  async function save() {
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch(`/api/admin/site-content/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ values }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (body.errors) setServerErrors(body.errors);
        setStatus({ kind: "error", text: body.error || "Could not save. Please try again." });
        return;
      }
      const next = merge(body.overrides);
      setSaved(next);
      setValues(next);
      setStatus({ kind: "success", text: "Saved. The live page is updated." });
      router.refresh();
    } catch {
      setStatus({ kind: "error", text: "Network error. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex-1 min-w-0 ml-0 md:ml-64 h-screen overflow-y-auto overflow-x-hidden bg-background">
      {/* Top bar */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-outline-variant/40 px-container-padding-mobile md:px-container-padding-desktop py-3 flex flex-wrap items-center gap-3">
        <Link
          href="/portal/admin/content"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-primary hover:text-secondary font-label-md text-label-md"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          Content
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="font-headline-sm text-headline-sm text-primary truncate">{definition.title} page text</h1>
          <p className="text-[12px] text-on-surface-variant">
            {dirty ? `${dirtyKeys.length} unsaved change${dirtyKeys.length === 1 ? "" : "s"}` : "All changes saved"}
          </p>
        </div>
        <a
          href={definition.path}
          target="_blank"
          rel="noreferrer"
          className="hidden sm:inline-flex items-center gap-1 text-on-surface-variant hover:text-primary text-body-sm"
        >
          View live
          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
        </a>
        <button
          type="button"
          onClick={resetAll}
          disabled={allOriginal}
          className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed text-label-md font-label-md"
        >
          Reset to original
        </button>
        <button
          type="button"
          onClick={save}
          disabled={!dirty || hasErrors || saving}
          title={hasErrors ? "Fix the highlighted fields first" : !dirty ? "No changes to save" : undefined}
          className="px-5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed text-label-md font-label-md inline-flex items-center gap-2"
        >
          {saving && <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>}
          {saving ? "Saving…" : "Save & publish"}
        </button>
      </div>

      {status && (
        <div
          role="status"
          className={`mx-container-padding-mobile md:mx-container-padding-desktop mt-4 rounded-lg px-4 py-3 text-body-sm flex items-center gap-2 ${
            status.kind === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-error-container text-on-error-container"
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">{status.kind === "success" ? "check_circle" : "error"}</span>
          {status.text}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(340px,440px)_minmax(0,1fr)] gap-gutter p-container-padding-mobile md:p-container-padding-desktop">
        {/* Fields */}
        <div className="space-y-stack-md min-w-0">
          <p className="text-body-sm text-on-surface-variant">{definition.description}</p>
          {definition.groups.map((group) => (
            <section
              key={group.id}
              onFocusCapture={(e) => {
                // A field may have its own anchor (e.g. a message shown elsewhere on the screen).
                const field = group.fields.find((f) => e.target.id === `field-${f.key}`);
                previewRef.current?.scrollTo(field?.anchor ?? group.anchor, group.view || "main");
              }}
              className="bg-surface-container-lowest rounded-xl border border-surface-container p-5 space-y-4 shadow-[0px_4px_20px_rgba(26,43,76,0.04)]"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-headline-sm text-[18px] text-primary">{group.label}</h2>
                {group.anchor && (
                  <button
                    type="button"
                    onClick={() => previewRef.current?.scrollTo(group.anchor, group.view || "main")}
                    className="text-[12px] text-on-surface-variant hover:text-primary inline-flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                    Show
                  </button>
                )}
              </div>
              {group.fields.map((field) => {
                const Input = field.type === "image" || field.type === "images" ? ImageField : FieldInput;
                return (
                <Input
                  key={field.key}
                  field={field}
                  value={values[field.key]}
                  error={errors[field.key]}
                  onChange={(v) => setValue(field.key, v)}
                  autoImages={field.auto ? (pageData[field.auto] || []).map((p) => p.src) : undefined}
                />
                );
              })}
            </section>
          ))}
        </div>

        {/* Preview */}
        <div className="xl:sticky xl:top-24 self-start min-w-0">
          <PreviewPane ref={previewRef} slug={slug} values={values} views={definition.views} />
        </div>
      </div>
    </div>
  );
}
