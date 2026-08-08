"use client";

import { useEffect, useState, useCallback } from "react";

const categories = ["spiritual", "social", "academic"];

export default function AdminGalleryManager() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState("social");
  const [caption, setCaption] = useState("");
  const [eventName, setEventName] = useState("");
  const [file, setFile] = useState(null);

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

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", category);
    formData.append("caption", caption);
    formData.append("eventName", eventName);

    const res = await fetch("/api/gallery/upload", { method: "POST", body: formData });

    if (res.ok) {
      setFile(null);
      setCaption("");
      setEventName("");
      await fetchMedia();
    } else {
      alert("Upload failed. Check console for details.");
    }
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

  return (
    <div>
      <form
        onSubmit={handleUpload}
        className="flex flex-col md:flex-row flex-wrap gap-4 items-start md:items-end mb-stack-lg bg-surface-container-lowest p-4 rounded-xl border border-surface-container"
      >
        <div>
          <label className="block text-label-md font-label-md text-on-surface-variant mb-1">File</label>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="text-body-sm"
          />
        </div>

        <div>
          <label className="block text-label-md font-label-md text-on-surface-variant mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-outline-variant rounded-lg px-3 py-2 bg-surface capitalize"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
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
          <label className="block text-label-md font-label-md text-on-surface-variant mb-1">Caption</label>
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
          disabled={!file || uploading}
          className="bg-primary text-on-primary py-2 px-6 rounded-lg text-label-md font-label-md hover:bg-primary-fixed transition-colors disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Upload"}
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
              <button
                onClick={() => handleDelete(item)}
                className="absolute top-2 right-2 bg-error text-on-error w-7 h-7 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <span className="material-symbols-outlined text-[16px]">delete</span>
              </button>
              {item.caption && (
                <div className="absolute bottom-0 inset-x-0 bg-primary/70 text-on-primary text-[11px] px-2 py-1 truncate">
                  {item.caption}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}