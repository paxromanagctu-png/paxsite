"use client";

// Modal media library: browse Cloudinary images as small cards and pick one or several.
import { useEffect, useMemo, useRef, useState } from "react";
import { thumbnailUrl, deliveryUrl } from "@/lib/content/images";
import { shrinkImage, UPLOAD_LIMIT } from "@/lib/shrinkImage";

// Compare images by their path after /upload/, ignoring transformations.
const idOf = (url) => (url.split("/image/upload/")[1] || url).replace(/^([a-z]_[^/]+\/)+/i, "");

export default function MediaPicker({ open, multiple = false, max = 1, selected = [], exclude = [], onClose, onConfirm, title = "Choose a photo", confirmLabel }) {
  const [images, setImages] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [folder, setFolder] = useState("all");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const dialogRef = useRef(null);

  async function load(next = null) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/media${next ? `?cursor=${encodeURIComponent(next)}` : ""}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Could not load photos.");
      setImages((prev) => (next ? [...prev, ...body.images] : body.images));
      setCursor(body.nextCursor);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    setPicked(selected);
    setQuery("");
    if (images.length === 0) load();
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    dialogRef.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const folders = useMemo(() => ["all", ...new Set(images.map((i) => i.folder))], [images]);
  const visible = images.filter(
    (img) => (folder === "all" || img.folder === folder) && (!query || img.name.toLowerCase().includes(query.toLowerCase()))
  );
  const pickedIds = picked.map(idOf);
  const excludedIds = exclude.map(idOf);

  function toggle(img) {
    const id = idOf(img.url);
    const url = deliveryUrl(img.url);
    if (!multiple) return setPicked([url]);
    setPicked((prev) => {
      const at = prev.map(idOf).indexOf(id);
      if (at >= 0) return prev.filter((_, i) => i !== at);
      if (prev.length >= max) return prev;
      return [...prev, url];
    });
  }

  async function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      // Large photos are shrunk on this device first (lib/shrinkImage.js).
      const small = await shrinkImage(file);
      if (small.size > UPLOAD_LIMIT) throw new Error("This photo is too large and couldn't be shrunk here. Try saving it as a JPEG, then upload it again.");
      const form = new FormData();
      form.append("file", small);
      const res = await fetch("/api/admin/media", { method: "POST", body: form });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Upload failed.");
      setImages((prev) => [body.image, ...prev]);
      setFolder("all");
      toggle(body.image);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="dialog-backdrop fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-primary/50" onClick={onClose} />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative bg-surface-container-lowest w-full sm:max-w-4xl max-h-[90vh] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col outline-none"
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-outline-variant/40">
          <div className="flex-1 min-w-0">
            <h2 className="font-headline-sm text-[20px] text-primary">{title}</h2>
            <p className="text-[12px] text-on-surface-variant">
              {multiple ? `Click photos in the order you want them added (up to ${max}).` : "Click a photo to choose it."}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-surface-container" aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-outline-variant/20">
          <div className="flex gap-1 overflow-x-auto hide-scrollbar">
            {folders.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFolder(f)}
                className={`px-3 py-1 rounded-full text-[13px] capitalize whitespace-nowrap ${
                  folder === f ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex-1" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name"
            className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-body-sm w-40"
          />
          <input ref={fileRef} type="file" accept="image/*,.heic,.heif" className="hidden" onChange={upload} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-primary/30 text-primary hover:bg-primary/5 text-[13px] disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-[18px] ${uploading ? "animate-spin" : ""}`}>{uploading ? "progress_activity" : "upload"}</span>
            {uploading ? "Uploading…" : "Upload new"}
          </button>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {error && <p className="mb-3 rounded-lg bg-error-container text-on-error-container px-3 py-2 text-body-sm">{error}</p>}
          {visible.length === 0 && !loading ? (
            <p className="text-center text-on-surface-variant py-12">No photos here yet. Use “Upload new” to add one.</p>
          ) : (
            <ul className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {visible.map((img) => {
                const order = pickedIds.indexOf(idOf(img.url));
                const isPicked = order >= 0;
                const used = excludedIds.includes(idOf(img.url));
                const full = (multiple && !isPicked && picked.length >= max) || used;
                return (
                  <li key={img.publicId}>
                    <button
                      type="button"
                      onClick={() => toggle(img)}
                      disabled={full}
                      aria-pressed={isPicked}
                      title={img.name}
                      className={`relative block w-full aspect-square rounded-lg overflow-hidden bg-surface-container ring-offset-2 transition ${
                        isPicked ? "ring-4 ring-secondary" : full ? "" : "hover:ring-2 hover:ring-primary/40"
                      } ${full ? (used ? "opacity-60 cursor-not-allowed" : "opacity-40 cursor-not-allowed") : ""}`}
                    >
                      <img src={thumbnailUrl(img.url)} alt={img.name} loading="lazy" className="w-full h-full object-cover" />
                      {used && (
                        <span className="absolute inset-x-0 bottom-0 bg-primary/80 text-on-primary text-[10px] uppercase tracking-wide py-0.5 text-center">
                          Added
                        </span>
                      )}
                      {isPicked && (
                        <span className="absolute top-1 right-1 w-6 h-6 rounded-full bg-secondary text-on-secondary text-[12px] font-bold flex items-center justify-center shadow">
                          {multiple ? order + 1 : <span className="material-symbols-outlined text-[16px]">check</span>}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {loading && <p className="text-center text-on-surface-variant py-6">Loading photos…</p>}
          {cursor && !loading && (
            <div className="text-center mt-4">
              <button type="button" onClick={() => load(cursor)} className="px-4 py-2 rounded-lg border border-outline-variant text-body-sm hover:bg-surface-container">
                Load more
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 px-5 py-3 border-t border-outline-variant/40">
          <span className="text-body-sm text-on-surface-variant flex-1">
            {multiple ? `${picked.length} of ${max} chosen` : picked.length ? "1 photo chosen" : "No photo chosen"}
          </span>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container text-label-md font-label-md">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(picked)}
            disabled={picked.length === 0}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-40 text-label-md font-label-md"
          >
            {confirmLabel ? confirmLabel(picked.length) : multiple ? "Use these photos" : "Use this photo"}
          </button>
        </div>
      </div>
    </div>
  );
}
