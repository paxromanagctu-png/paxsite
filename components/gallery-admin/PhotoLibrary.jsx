"use client";

// "All photos" tab: every gallery photo, which albums it is in, captions, uploads,
// and permanent deletion.
import { useState } from "react";
import GalleryUploader from "@/components/gallery-admin/GalleryUploader";
import { galleryApi, thumb } from "@/components/gallery-admin/api";
import { leave } from "@/lib/leave";

export default function PhotoLibrary({ data, reload }) {
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null); // { id, value }
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  // Optimistic changes shown before the server answers (cleared when it does).
  const [gone, setGone] = useState(() => new Set()); // photos being deleted
  const [captions, setCaptions] = useState({}); // id -> caption being saved

  const photos = data.photos.filter((p) => !gone.has(p.id)).map((p) => (p.id in captions ? { ...p, caption: captions[p.id] } : p));
  const albumName = Object.fromEntries(data.albums.map((a) => [a.id, a.name]));
  const shown = photos.filter((p) => (filter === "all" ? true : filter === "none" ? p.albumIds.length === 0 : p.albumIds.includes(filter)));

  async function run(label, fn) {
    setBusy(label);
    setError("");
    try {
      await fn();
      await reload();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy("");
    }
  }

  // Optimistic: the new caption shows at once; on failure the old one comes back.
  async function saveCaption() {
    const { id, value } = editing;
    setCaptions((c) => ({ ...c, [id]: value }));
    setEditing(null);
    if (!(await run("", () => galleryApi(`/photos/${id}`, { method: "PATCH", body: { caption: value } })))) setEditing({ id, value });
    setCaptions(({ [id]: _, ...rest }) => rest);
  }

  function remove(p) {
    const inAlbums = p.albumIds.map((id) => `“${albumName[id]}”`).join(", ");
    const msg = `Delete this ${p.resourceType === "video" ? "video" : "photo"} permanently?\n\n${
      inAlbums ? `It will disappear from: ${inAlbums}.\n` : ""
    }The file is removed from Cloudinary and cannot be recovered.\n\nTo only take it out of an album, open that album instead.`;
    if (!confirm(msg)) return;
    // Optimistic: hidden at once; shown again if the delete fails.
    const hidden = leave(p.id, () => setGone((g) => new Set(g).add(p.id)));
    Promise.all([run("", () => galleryApi(`/photos/${p.id}`, { method: "DELETE" })), hidden]).then(() =>
      setGone((g) => {
        const next = new Set(g);
        next.delete(p.id);
        return next;
      }),
    );
  }

  return (
    <div className="space-y-stack-md">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setUploading((v) => !v)}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 text-label-md font-label-md"
        >
          <span className="material-symbols-outlined text-[18px]">upload</span>
          Upload photos
        </button>
        <label htmlFor="library-filter" className="text-body-sm text-on-surface-variant ml-2">
          Show
        </label>
        <select id="library-filter" value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm">
          <option value="all">All photos ({photos.length})</option>
          <option value="none">Not in any album ({photos.filter((p) => p.albumIds.length === 0).length})</option>
          {data.albums.map((a) => (
            <option key={a.id} value={a.id}>
              In “{a.name}”
            </option>
          ))}
        </select>
      </div>

      {uploading && (
        <GalleryUploader
          onCancel={() => setUploading(false)}
          onDone={async (allOk) => {
            await reload();
            if (allOk) setUploading(false);
          }}
        />
      )}

      {(busy || error) && (
        <p role="status" className={`text-body-sm ${error ? "text-error" : "text-on-surface-variant"}`}>
          {error || busy}
        </p>
      )}

      {shown.length === 0 ? (
        <p className="text-on-surface-variant py-8 text-center">No photos here.</p>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {shown.map((p) => (
            <li key={p.id} data-leave={p.id} className="rounded-xl overflow-hidden border border-surface-container bg-surface-container-lowest flex flex-col">
              {p.resourceType === "video" ? (
                <video preload="metadata" src={p.src} className="w-full h-40 object-cover" muted />
              ) : (
                <img src={thumb(p.src, 400)} alt={p.caption || ""} loading="lazy" className="w-full h-40 object-cover" />
              )}
              <div className="p-2 flex-1 flex flex-col gap-2">
                {editing?.id === p.id ? (
                  <>
                    <input
                      autoFocus
                      value={editing.value}
                      maxLength={200}
                      onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                      onKeyDown={(e) => e.key === "Enter" && saveCaption()}
                      placeholder="Caption"
                      aria-label="Caption"
                      className="w-full border border-outline-variant rounded px-2 py-1 text-body-sm bg-surface"
                    />
                    <div className="flex gap-2">
                      <button type="button" onClick={saveCaption} disabled={!!busy} className="flex-1 bg-primary text-on-primary text-body-sm py-1 rounded disabled:opacity-50">
                        Save
                      </button>
                      <button type="button" onClick={() => setEditing(null)} className="flex-1 bg-surface-container text-body-sm py-1 rounded">
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-start gap-1">
                    <p className={`flex-1 text-body-sm line-clamp-2 ${p.caption ? "text-on-surface" : "text-on-surface-variant italic"}`}>{p.caption || "No caption"}</p>
                    <button type="button" onClick={() => setEditing({ id: p.id, value: p.caption })} aria-label="Edit caption" className="p-1 rounded hover:bg-surface-container text-primary">
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button type="button" onClick={() => remove(p)} disabled={!!busy} aria-label="Delete permanently" className="p-1 rounded hover:bg-error-container/50 text-error">
                      <span className="material-symbols-outlined text-[18px]">delete_forever</span>
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap gap-1 mt-auto">
                  {p.albumIds.length === 0 ? (
                    <span className="text-[11px] text-on-surface-variant italic">Not in any album</span>
                  ) : (
                    p.albumIds.map((id) => (
                      <span key={id} className="text-[11px] px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant truncate max-w-full">
                        {albumName[id]}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
