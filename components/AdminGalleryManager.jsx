"use client";

import { useEffect, useState, useCallback, useMemo } from "react";

export default function AdminGalleryManager() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 });
  const [category, setCategory] = useState("");
  const [caption, setCaption] = useState("");
  const [eventName, setEventName] = useState("");
  const [files, setFiles] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ category: "", caption: "", eventName: "" });
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/gallery");
    const data = await res.json();
    setMedia(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  // Categories that already exist across your uploads — powers the
  // autocomplete suggestions in both the upload form and the edit form,
  // so past categories are easy to reuse without being locked to a fixed list.
  const existingCategories = useMemo(
    () => [...new Set(media.map((m) => m.category).filter((c) => c && c !== "uncategorized"))].sort(),
    [media]
  );

  // Normalize so "Retreat", "retreat", and " retreat " all collapse to the
  // same category instead of fragmenting into separate filter buttons later.
  const normalizeCategory = (value) => value.trim().toLowerCase();

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!files.length) return;

    const normalizedCategory = normalizeCategory(category) || "uncategorized";

    setUploading(true);
    setUploadProgress({ done: 0, total: files.length });

    for (let i = 0; i < files.length; i++) {
      const formData = new FormData();
      formData.append("file", files[i]);
      formData.append("category", normalizedCategory);
      formData.append("caption", caption);
      formData.append("eventName", eventName);

      const res = await fetch("/api/gallery/upload", { method: "POST", body: formData });
      if (!res.ok) {
        alert(`Upload failed on file ${i + 1} of ${files.length}. Stopping here.`);
        break;
      }
      setUploadProgress((prev) => ({ ...prev, done: prev.done + 1 }));
    }

    setFiles([]);
    setCaption("");
    setEventName("");
    await fetchMedia();
    setUploading(false);
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete "${item.caption || item.publicId}"? This can't be undone.`)) return;
    await fetch("/api/gallery/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicId: item.publicId, resourceType: item.resourceType }),
    });
    setMedia((prev) => prev.filter((m) => m.publicId !== item.publicId));
  };

  const openEdit = (item) => {
    setEditingId(item.publicId);
    setEditForm({ category: item.category, caption: item.caption, eventName: item.eventName });
  };

  const closeEdit = () => {
    setEditingId(null);
    setEditForm({ category: "", caption: "", eventName: "" });
  };

  const saveEdit = async (item) => {
    setSavingEdit(true);
    const normalized = { ...editForm, category: normalizeCategory(editForm.category) || "uncategorized" };

    const res = await fetch("/api/gallery/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        publicId: item.publicId,
        resourceType: item.resourceType,
        ...normalized,
      }),
    });

    if (res.ok) {
      setMedia((prev) =>
        prev.map((m) => (m.publicId === item.publicId ? { ...m, ...normalized } : m))
      );
      closeEdit();
    } else {
      alert("Update failed. Check console for details.");
    }
    setSavingEdit(false);
  };

  return (
    <div>
      <form
        onSubmit={handleUpload}
        className="flex flex-col md:flex-row flex-wrap gap-4 items-start md:items-end mb-stack-lg bg-surface-container-lowest p-4 rounded-xl border border-surface-container"
      >
        <div>
          <label className="block text-label-md font-label-md text-on-surface-variant mb-1">
            Files {files.length > 0 && `(${files.length} selected)`}
          </label>
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files))}
            className="text-body-sm"
          />
        </div>

        <div>
          <label className="block text-label-md font-label-md text-on-surface-variant mb-1">Category</label>
          <input
            type="text"
            list="category-suggestions"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Retreat, Outreach, Fundraiser..."
            className="border border-outline-variant rounded-lg px-3 py-2 bg-surface capitalize"
          />
          <datalist id="category-suggestions">
            {existingCategories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-label-md font-label-md text-on-surface-variant mb-1">Event Name</label>
          <input
            type="text"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            placeholder="e.g. Annual Harvest 2024"
            className="border border-outline-variant rounded-lg px-3 py-2 bg-surface"
          />
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-label-md font-label-md text-on-surface-variant mb-1">
            Caption {files.length > 1 && "(applied to all selected files)"}
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="e.g. Opening Mass 2024"
            className="border border-outline-variant rounded-lg px-3 py-2 bg-surface w-full"
          />
        </div>

        <button
          type="submit"
          disabled={!files.length || uploading}
          className="bg-primary text-on-primary py-2 px-6 rounded-lg text-label-md font-label-md hover:bg-primary-fixed transition-colors disabled:opacity-50"
        >
          {uploading ? `Uploading ${uploadProgress.done}/${uploadProgress.total}...` : "Upload"}
        </button>
      </form>

      {loading ? (
        <p className="text-on-surface-variant">Loading gallery...</p>
      ) : media.length === 0 ? (
        <p className="text-on-surface-variant">No media uploaded yet.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {media.map((item) => (
            <div key={item.publicId} className="relative group rounded-xl overflow-hidden border border-surface-container">
              {item.resourceType === "video" ? (
                <video src={item.src} className="w-full h-40 object-cover" muted />
              ) : (
                <img src={item.src} className="w-full h-40 object-cover" alt={item.caption || item.publicId} />
              )}
              <span className="absolute top-2 left-2 px-2 py-1 bg-secondary-container/90 text-primary text-[10px] uppercase rounded-full">
                {item.category}
              </span>

              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(item)}
                  className="bg-surface text-primary w-7 h-7 rounded-full flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[16px]">edit</span>
                </button>
                <button
                  onClick={() => handleDelete(item)}
                  className="bg-error text-on-error w-7 h-7 rounded-full flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>

              {item.caption && (
                <div className="absolute bottom-0 inset-x-0 bg-primary/70 text-on-primary text-[11px] px-2 py-1 truncate">
                  {item.caption}
                </div>
              )}

              {editingId === item.publicId && (
                <div className="absolute inset-0 bg-background/95 p-3 flex flex-col gap-2 z-10">
                  <input
                    type="text"
                    list="category-suggestions"
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    placeholder="Category"
                    className="border border-outline-variant rounded px-2 py-1 text-body-sm bg-surface capitalize"
                  />
                  <input
                    type="text"
                    value={editForm.eventName}
                    onChange={(e) => setEditForm({ ...editForm, eventName: e.target.value })}
                    placeholder="Event name"
                    className="border border-outline-variant rounded px-2 py-1 text-body-sm bg-surface"
                  />
                  <input
                    type="text"
                    value={editForm.caption}
                    onChange={(e) => setEditForm({ ...editForm, caption: e.target.value })}
                    placeholder="Caption"
                    className="border border-outline-variant rounded px-2 py-1 text-body-sm bg-surface"
                  />
                  <div className="flex gap-2 mt-auto">
                    <button
                      onClick={() => saveEdit(item)}
                      disabled={savingEdit}
                      className="flex-1 bg-primary text-on-primary text-body-sm py-1 rounded disabled:opacity-50"
                    >
                      {savingEdit ? "Saving..." : "Save"}
                    </button>
                    <button
                      onClick={closeEdit}
                      className="flex-1 bg-surface-container text-on-surface text-body-sm py-1 rounded"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}