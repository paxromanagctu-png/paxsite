"use client";

// Albums tab: every album as a card, plus creating a new (empty) album.
import { useState } from "react";
import { galleryApi, thumb } from "@/components/gallery-admin/api";

export default function AlbumList({ data, onOpen, reload }) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { album } = await galleryApi("/albums", { method: "POST", body: { name, categoryId: categoryId || null } });
      await reload();
      setCreating(false);
      setName("");
      setCategoryId("");
      onOpen(album.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const shown = data.albums.filter((a) => !search || a.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-stack-md">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 text-label-md font-label-md"
        >
          <span className="material-symbols-outlined text-[18px]">create_new_folder</span>
          New album
        </button>
        <span className="text-body-sm text-on-surface-variant">
          {data.albums.length} album{data.albums.length === 1 ? "" : "s"}. The public gallery also shows an automatic “All Photos” album.
        </span>
        <div className="flex-1" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search albums"
          aria-label="Search albums"
          className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-sm w-48"
        />
      </div>

      {creating && (
        <form onSubmit={create} className="bg-surface-container-lowest rounded-xl border border-surface-container p-4 flex flex-col md:flex-row gap-3 md:items-end">
          <label className="block flex-1">
            <span className="block text-label-md font-label-md text-on-surface-variant mb-1">Album name</span>
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="e.g. Annual Harvest 2026" className="w-full border border-outline-variant rounded-lg px-3 py-2 bg-surface" />
          </label>
          <label className="block md:w-56">
            <span className="block text-label-md font-label-md text-on-surface-variant mb-1">Category</span>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full border border-outline-variant rounded-lg px-3 py-2 bg-surface capitalize">
              <option value="">No category</option>
              {data.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setCreating(false)} className="px-4 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container text-label-md font-label-md">
              Cancel
            </button>
            <button type="submit" disabled={!name.trim() || busy} className="bg-primary text-on-primary py-2 px-5 rounded-lg text-label-md font-label-md disabled:opacity-50">
              {busy ? "Creating…" : "Create & open"}
            </button>
          </div>
          {error && <p className="text-error text-body-sm md:basis-full">{error}</p>}
        </form>
      )}

      {shown.length === 0 ? (
        <p className="text-on-surface-variant py-8 text-center">{data.albums.length ? "No albums match your search." : "No albums yet. Create one to start."}</p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
          {shown.map((album) => (
            <li key={album.id}>
              <button
                type="button"
                onClick={() => onOpen(album.id)}
                className="w-full text-left bg-surface-container-lowest rounded-xl overflow-hidden border border-surface-container shadow-[0px_4px_20px_rgba(26,43,76,0.06)] hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] hover:-translate-y-0.5 transition-all group"
              >
                <div className="relative h-44 bg-surface-variant flex items-center justify-center">
                  {album.cover ? (
                    album.cover.resourceType === "video" ? (
                      <video preload="metadata" src={album.cover.src} className="w-full h-full object-cover" muted />
                    ) : (
                      <img src={thumb(album.cover.src, 480)} alt="" loading="lazy" className="w-full h-full object-cover" />
                    )
                  ) : (
                    <span className="material-symbols-outlined text-[48px] text-outline">photo_library</span>
                  )}
                  {album.category && (
                    <span className="absolute top-3 left-3 px-3 py-1 bg-secondary-container/90 text-on-secondary-container text-[10px] uppercase tracking-wide rounded-full capitalize">
                      {album.category.name}
                    </span>
                  )}
                  <span className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 text-white text-[11px] rounded-full flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">photo_library</span>
                    {album.photos.length}
                  </span>
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-headline-sm text-[18px] text-primary truncate">{album.name}</h3>
                    {album.photos.length === 0 && <p className="text-[12px] text-on-surface-variant">Empty: hidden on the public site</p>}
                  </div>
                  <span className="inline-flex items-center gap-1 text-primary text-label-md font-label-md shrink-0">
                    Edit
                    <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
