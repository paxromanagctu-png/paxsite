"use client";

// Upload photos/videos to the gallery, optionally straight into an album.
import { useRef, useState } from "react";

const MAX_BYTES = 4 * 1024 * 1024; // hosting limit per request

export default function GalleryUploader({ albumId, albumName, onDone, onCancel }) {
  const [files, setFiles] = useState([]);
  const [caption, setCaption] = useState("");
  const [progress, setProgress] = useState(null); // { done, total }
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const tooBig = files.filter((f) => f.size > MAX_BYTES);
  const ok = files.filter((f) => f.size <= MAX_BYTES);

  async function upload(e) {
    e.preventDefault();
    if (!ok.length) return;
    setError("");
    setProgress({ done: 0, total: ok.length });
    const failed = [];
    for (const file of ok) {
      const form = new FormData();
      form.append("file", file);
      form.append("caption", caption);
      if (albumId) form.append("albumId", albumId);
      const res = await fetch("/api/gallery/upload", { method: "POST", body: form }).catch(() => null);
      if (!res?.ok) failed.push(file.name);
      setProgress((p) => ({ ...p, done: p.done + 1 }));
    }
    setProgress(null);
    setFiles([]);
    setCaption("");
    if (inputRef.current) inputRef.current.value = "";
    if (failed.length) setError(`These could not be uploaded: ${failed.join(", ")}`);
    onDone?.(failed.length === 0);
  }

  return (
    <form onSubmit={upload} className="bg-surface-container-lowest rounded-xl border border-surface-container p-4 space-y-3">
      <p className="font-label-md text-label-md text-on-surface">
        {albumName ? `Upload new photos into “${albumName}”` : "Upload new photos to the gallery"}
      </p>
      <div className="flex flex-col md:flex-row gap-3 md:items-end">
        <label className="block flex-1">
          <span className="block text-[12px] text-on-surface-variant mb-1">Files (photos or videos, up to 4 MB each)</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/*,video/*,.heic,.heif"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
            className="text-body-sm w-full"
          />
        </label>
        <label className="block flex-1">
          <span className="block text-[12px] text-on-surface-variant mb-1">Caption (optional, for every file)</span>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={200}
            placeholder="e.g. Opening Mass"
            className="w-full border border-outline-variant rounded-lg px-3 py-2 bg-surface"
          />
        </label>
        <div className="flex gap-2">
          {onCancel && (
            <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container text-label-md font-label-md">
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={!ok.length || !!progress}
            className="bg-primary text-on-primary py-2 px-5 rounded-lg text-label-md font-label-md hover:bg-primary/90 disabled:opacity-50 inline-flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">upload</span>
            {progress ? `Uploading ${progress.done}/${progress.total}…` : ok.length ? `Upload ${ok.length}` : "Upload"}
          </button>
        </div>
      </div>
      {tooBig.length > 0 && (
        <p className="text-body-sm text-error">
          Over 4 MB, will be skipped: {tooBig.map((f) => f.name).join(", ")}. Shrink them first (sending through WhatsApp does this).
        </p>
      )}
      {error && <p className="text-body-sm text-error">{error}</p>}
    </form>
  );
}
