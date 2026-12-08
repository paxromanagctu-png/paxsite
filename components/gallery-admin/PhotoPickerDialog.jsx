"use client";

// Choose existing gallery photos to add to an album. Photos already in the album are marked.
import { useEffect, useState } from "react";
import { thumb } from "@/components/gallery-admin/api";

export default function PhotoPickerDialog({ open, photos, albums, alreadyIn, onClose, onConfirm }) {
  const [picked, setPicked] = useState([]);
  const [filter, setFilter] = useState("all"); // "all" | "none" | albumId

  useEffect(() => {
    if (!open) return;
    setPicked([]);
    setFilter("all");
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  const inAlbum = new Set(alreadyIn);
  const shown = photos.filter((p) => (filter === "all" ? true : filter === "none" ? p.albumIds.length === 0 : p.albumIds.includes(filter)));
  const toggle = (id) => setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="dialog-backdrop fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-6">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-primary/50" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label="Add photos from the gallery" className="relative bg-surface-container-lowest w-full sm:max-w-4xl max-h-[90vh] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-outline-variant/40">
          <div className="flex-1">
            <h2 className="font-headline-sm text-[20px] text-primary">Add photos from the gallery</h2>
            <p className="text-[12px] text-on-surface-variant">A photo can be in any number of albums. Adding it here does not remove it from others.</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-surface-container" aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="px-5 py-3 border-b border-outline-variant/20 flex items-center gap-2">
          <label htmlFor="picker-filter" className="text-body-sm text-on-surface-variant">
            Show
          </label>
          <select id="picker-filter" value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm">
            <option value="all">All photos ({photos.length})</option>
            <option value="none">Not in any album</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                From “{a.name}”
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {shown.length === 0 ? (
            <p className="text-center text-on-surface-variant py-12">No photos here.</p>
          ) : (
            <ul className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {shown.map((p) => {
                const already = inAlbum.has(p.id);
                const order = picked.indexOf(p.id);
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      disabled={already}
                      onClick={() => toggle(p.id)}
                      aria-pressed={order >= 0}
                      title={p.caption || undefined}
                      className={`relative block w-full aspect-square rounded-lg overflow-hidden bg-surface-container ring-offset-2 ${
                        order >= 0 ? "ring-4 ring-secondary" : already ? "opacity-50 cursor-not-allowed" : "hover:ring-2 hover:ring-primary/40"
                      }`}
                    >
                      {p.resourceType === "video" ? (
                        <span className="w-full h-full flex items-center justify-center material-symbols-outlined text-[32px] text-primary">movie</span>
                      ) : (
                        <img src={thumb(p.src, 200)} alt={p.caption || ""} loading="lazy" className="w-full h-full object-cover" />
                      )}
                      {already && <span className="absolute inset-x-0 bottom-0 bg-primary/85 text-on-primary text-[10px] uppercase py-0.5 text-center">In album</span>}
                      {order >= 0 && (
                        <span className="absolute top-1 right-1 w-6 h-6 rounded-full bg-secondary text-on-secondary text-[12px] font-bold flex items-center justify-center">{order + 1}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center gap-3 px-5 py-3 border-t border-outline-variant/40">
          <span className="flex-1 text-body-sm text-on-surface-variant">{picked.length} chosen</span>
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container text-label-md font-label-md">
            Cancel
          </button>
          <button
            type="button"
            disabled={!picked.length}
            onClick={() => onConfirm(picked)}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-40 text-label-md font-label-md"
          >
            Add {picked.length || ""} to album
          </button>
        </div>
      </div>
    </div>
  );
}
