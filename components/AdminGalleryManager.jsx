"use client";

// Content → Gallery. Three tabs: Albums (open one to edit it), All photos, Categories.
// Data: GET /api/admin/gallery → { photos, albums, categories }.
import { useCallback, useEffect, useState } from "react";
import AlbumList from "@/components/gallery-admin/AlbumList";
import AlbumEditor from "@/components/gallery-admin/AlbumEditor";
import PhotoLibrary from "@/components/gallery-admin/PhotoLibrary";
import CategoryManager from "@/components/gallery-admin/CategoryManager";
import { galleryApi } from "@/components/gallery-admin/api";

const TABS = [
  { id: "albums", label: "Albums", icon: "photo_album" },
  { id: "photos", label: "All photos", icon: "photo_library" },
  { id: "categories", label: "Categories", icon: "sell" },
];

export default function AdminGalleryManager() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("albums");
  const [openAlbumId, setOpenAlbumId] = useState(null);

  const reload = useCallback(async () => {
    try {
      setData(await galleryApi(""));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  if (!data) return <p className={error ? "text-error" : "text-on-surface-variant"}>{error || "Loading gallery…"}</p>;

  const openAlbum = openAlbumId && data.albums.find((a) => a.id === openAlbumId);

  return (
    <div className="space-y-stack-md">
      <div role="tablist" aria-label="Gallery sections" className="flex gap-1 border-b border-outline-variant/40">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id);
              setOpenAlbumId(null);
            }}
            className={`inline-flex items-center gap-1 px-4 py-2 -mb-px border-b-2 text-label-md font-label-md ${
              tab === t.id ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-primary"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">{t.icon}</span>
            {t.label}
            <span className="ml-1 text-[11px] px-1.5 rounded-full bg-surface-container">
              {t.id === "albums" ? data.albums.length : t.id === "photos" ? data.photos.length : data.categories.length}
            </span>
          </button>
        ))}
      </div>

      {error && <p className="text-error text-body-sm">{error}</p>}

      {tab === "albums" &&
        (openAlbum ? (
          <AlbumEditor key={openAlbum.id} album={openAlbum} data={data} reload={reload} onBack={() => setOpenAlbumId(null)} />
        ) : (
          <AlbumList data={data} reload={reload} onOpen={setOpenAlbumId} />
        ))}
      {tab === "photos" && <PhotoLibrary data={data} reload={reload} />}
      {tab === "categories" && <CategoryManager data={data} reload={reload} />}
    </div>
  );
}
