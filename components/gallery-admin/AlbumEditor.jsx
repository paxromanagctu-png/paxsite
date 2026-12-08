"use client";

// One album: name, description, category, cover; add photos (from the gallery or new uploads);
// remove photos from the album (they stay in the gallery); delete the album (photos kept).
import { useState } from "react";
import GalleryUploader from "@/components/gallery-admin/GalleryUploader";
import PhotoPickerDialog from "@/components/gallery-admin/PhotoPickerDialog";
import { galleryApi, thumb } from "@/components/gallery-admin/api";

export default function AlbumEditor({ album, data, onBack, reload }) {
  const [name, setName] = useState(album.name);
  const [description, setDescription] = useState(album.description);
  const [categoryId, setCategoryId] = useState(album.category?.id || "");
  const [selected, setSelected] = useState(new Set());
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mode, setMode] = useState(null); // "upload" | "pick" | null

  const detailsChanged = name.trim() !== album.name || description.trim() !== album.description || (categoryId || null) !== (album.category?.id || null);
  const coverId = album.cover?.id;

  async function run(label, fn, done) {
    setBusy(label);
    setError("");
    setNotice("");
    try {
      await fn();
      await reload();
      if (done) setNotice(done);
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy("");
    }
  }

  const saveDetails = () =>
    run("Saving…", () => galleryApi(`/albums/${album.id}`, { method: "PATCH", body: { name, description, categoryId: categoryId || null } }), "Album saved.");

  const setCover = (photoId) => run("Setting cover…", () => galleryApi(`/albums/${album.id}`, { method: "PATCH", body: { coverPhotoId: photoId } }), "Cover updated.");

  async function removeFromAlbum(ids) {
    const ok = await run(
      "Removing…",
      () => galleryApi(`/albums/${album.id}/photos`, { method: "DELETE", body: { photoIds: ids } }),
      `${ids.length} photo${ids.length === 1 ? "" : "s"} removed from this album. They are still in the gallery.`
    );
    if (ok) setSelected(new Set());
  }

  async function addPhotos(ids) {
    setMode(null);
    await run("Adding…", () => galleryApi(`/albums/${album.id}/photos`, { method: "POST", body: { photoIds: ids } }), `${ids.length} photo${ids.length === 1 ? "" : "s"} added.`);
  }

  async function deleteAlbum() {
    if (!confirm(`Delete the album “${album.name}”?\n\nOnly the album is deleted. Its ${album.photos.length} photo(s) stay in the gallery and in any other albums.`)) return;
    setBusy("Deleting…");
    try {
      await galleryApi(`/albums/${album.id}`, { method: "DELETE" });
      await reload();
      onBack();
    } catch (e) {
      setError(e.message);
      setBusy("");
    }
  }

  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <div className="space-y-stack-md">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-primary hover:text-secondary font-label-md text-label-md">
        <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        All albums
      </button>

      {/* Details */}
      <section className="bg-surface-container-lowest rounded-xl border border-surface-container p-4 md:p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-3">
          <label className="block">
            <span className="block text-label-md font-label-md text-on-surface-variant mb-1">Album name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              className="w-full border border-outline-variant rounded-lg px-3 py-2 bg-surface font-headline-sm text-[18px] text-primary"
            />
          </label>
          <label className="block">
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
        </div>
        <label className="block">
          <span className="block text-label-md font-label-md text-on-surface-variant mb-1">Description (optional)</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={300}
            rows={2}
            className="w-full border border-outline-variant rounded-lg px-3 py-2 bg-surface resize-y"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={saveDetails}
            disabled={!detailsChanged || !name.trim() || !!busy}
            className="bg-primary text-on-primary py-2 px-5 rounded-lg text-label-md font-label-md hover:bg-primary/90 disabled:opacity-40"
          >
            Save album
          </button>
          <span className="text-[12px] text-on-surface-variant">Manage the category list under the Categories tab.</span>
          <div className="flex-1" />
          <button type="button" onClick={deleteAlbum} disabled={!!busy} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-error hover:bg-error-container/50 text-body-sm disabled:opacity-40">
            <span className="material-symbols-outlined text-[18px]">delete</span>
            Delete album (keep photos)
          </button>
        </div>
      </section>

      {/* Add photos */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMode("pick")}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary text-label-md font-label-md"
        >
          <span className="material-symbols-outlined text-[18px]">photo_library</span>
          Add from gallery
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === "upload" ? null : "upload")}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-lg border border-primary/30 text-primary hover:bg-primary/5 text-label-md font-label-md"
        >
          <span className="material-symbols-outlined text-[18px]">upload</span>
          Upload new
        </button>
        {album.photos.length > 0 && (
          <button
            type="button"
            onClick={() => setSelected(selected.size === album.photos.length ? new Set() : new Set(album.photos.map((p) => p.id)))}
            className="px-3 py-2 rounded-lg border border-outline-variant text-body-sm hover:bg-surface-container"
          >
            {selected.size === album.photos.length ? "Clear selection" : "Select all"}
          </button>
        )}
        <span className="text-body-sm text-on-surface-variant ml-auto">
          {album.photos.length} photo{album.photos.length === 1 ? "" : "s"}
        </span>
      </div>

      {mode === "upload" && (
        <GalleryUploader
          albumId={album.id}
          albumName={album.name}
          onCancel={() => setMode(null)}
          onDone={async (allOk) => {
            await reload();
            if (allOk) setMode(null);
          }}
        />
      )}

      <PhotoPickerDialog
        open={mode === "pick"}
        photos={data.photos}
        albums={data.albums.filter((a) => a.id !== album.id)}
        alreadyIn={album.photos.map((p) => p.id)}
        onClose={() => setMode(null)}
        onConfirm={addPhotos}
      />

      {selected.size > 0 && (
        <div className="sticky top-2 z-20 bg-primary text-on-primary rounded-xl px-4 py-3 flex flex-wrap items-center gap-3 shadow-lg">
          <span className="font-label-md">{selected.size} selected</span>
          <div className="flex-1" />
          <button type="button" onClick={() => removeFromAlbum([...selected])} disabled={!!busy} className="px-3 py-1.5 rounded-lg bg-on-primary/15 hover:bg-on-primary/25 text-body-sm">
            Remove from album
          </button>
        </div>
      )}

      {(busy || error || notice) && (
        <p role="status" className={`text-body-sm ${error ? "text-error" : notice ? "text-green-700" : "text-on-surface-variant"}`}>
          {error || busy || notice}
        </p>
      )}

      {album.photos.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-outline-variant rounded-xl text-on-surface-variant">
          <span className="material-symbols-outlined text-[40px] mb-2">add_photo_alternate</span>
          <p>This album is empty. Add photos from the gallery or upload new ones.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {album.photos.map((p) => {
            const isSelected = selected.has(p.id);
            const isCover = p.id === coverId;
            return (
              <li key={p.id} className={`rounded-xl overflow-hidden border bg-surface-container-lowest ${isSelected ? "border-secondary ring-2 ring-secondary" : "border-surface-container"}`}>
                <div className="relative">
                  {p.resourceType === "video" ? (
                    <video preload="metadata" src={p.src} className="w-full h-40 object-cover" muted />
                  ) : (
                    <img src={thumb(p.src, 400)} alt={p.caption || ""} loading="lazy" className="w-full h-40 object-cover" />
                  )}
                  <label className="absolute top-2 left-2 w-7 h-7 rounded-md bg-surface/90 flex items-center justify-center cursor-pointer shadow">
                    <input type="checkbox" checked={isSelected} onChange={() => toggle(p.id)} className="rounded text-secondary" aria-label="Select photo" />
                  </label>
                  {isCover ? (
                    <span className="absolute top-2 right-2 px-2 py-1 rounded-full bg-secondary text-on-secondary text-[10px] uppercase font-bold flex items-center gap-1 shadow">
                      <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        star
                      </span>
                      Cover
                    </span>
                  ) : (
                    p.resourceType === "image" && (
                      <button
                        type="button"
                        onClick={() => setCover(p.id)}
                        disabled={!!busy}
                        className="absolute top-2 right-2 px-2 py-1 rounded-full bg-black/60 text-white text-[10px] uppercase flex items-center gap-1 hover:bg-black/80"
                      >
                        <span className="material-symbols-outlined text-[14px]">star</span>
                        Make cover
                      </button>
                    )
                  )}
                </div>
                <div className="p-2 flex items-center gap-1">
                  <p className={`flex-1 text-body-sm truncate ${p.caption ? "text-on-surface" : "text-on-surface-variant italic"}`}>{p.caption || "No caption"}</p>
                  <button
                    type="button"
                    onClick={() => removeFromAlbum([p.id])}
                    disabled={!!busy}
                    title="Remove from this album (keeps the photo)"
                    aria-label="Remove from this album"
                    className="p-1 rounded hover:bg-surface-container text-on-surface-variant"
                  >
                    <span className="material-symbols-outlined text-[18px]">remove_circle</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-[12px] text-on-surface-variant">Captions and permanent deletion are under the “All photos” tab, because a photo can be in several albums.</p>
    </div>
  );
}
