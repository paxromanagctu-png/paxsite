"use client";

// Public gallery: album cards (with an automatic "All Photos" album first), category
// filter and search; inside an album, a masonry grid with a lightbox.
// Data comes from lib/gallery.js getPublicGallery(): { albums, photos, categories }.
import { useEffect, useMemo, useState } from "react";

const DEFAULT_LABELS = {
  all: "All",
  allPhotos: "All Photos",
  allPhotosBody: "Every photo from every album.",
  search: "Search albums...",
  noAlbums: "No albums yet.",
  noMatch: "No albums match your search.",
  viewAlbum: "View album",
  allAlbums: "All Albums",
  photos: "photos",
};

export default function GalleryAlbums({ albums = [], photos = [], categories = [], labels: labelsProp }) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const allAlbum = useMemo(
    () =>
      photos.length
        ? {
            id: "__all",
            name: labels.allPhotos,
            description: labels.allPhotosBody,
            category: null,
            cover: photos.find((p) => p.resourceType === "image") || photos[0],
            photos,
          }
        : null,
    [photos, labels.allPhotos, labels.allPhotosBody]
  );

  const visible = useMemo(() => {
    const q = search.toLowerCase();
    const list = albums.filter(
      (a) => (activeTab === "all" || a.category?.name === activeTab) && (!q || a.name.toLowerCase().includes(q) || a.description?.toLowerCase().includes(q))
    );
    // "All Photos" leads the list when no category filter is active.
    return activeTab === "all" && allAlbum && (!q || allAlbum.name.toLowerCase().includes(q)) ? [allAlbum, ...list] : list;
  }, [albums, allAlbum, activeTab, search]);

  const items = selected?.photos || [];
  const lightboxItem = lightboxIndex === null ? null : items[lightboxIndex];

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") setLightboxIndex((i) => (i + 1) % items.length);
      if (e.key === "ArrowLeft") setLightboxIndex((i) => (i - 1 + items.length) % items.length);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxIndex, items.length]);

  // ───────────────────────── Album grid ─────────────────────────
  if (!selected) {
    return (
      <div>
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-stack-lg">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter albums by category">
            {["all", ...categories].map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full font-label-md text-label-md capitalize transition-colors ${
                  activeTab === tab ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-variant"
                }`}
              >
                {tab === "all" ? labels.all : tab}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">search</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={labels.search}
              aria-label={labels.search}
              className="w-full bg-surface border border-outline-variant rounded-full pl-10 pr-4 py-2 font-body-sm text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
            />
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="text-center text-on-surface-variant py-stack-lg whitespace-pre-line">{photos.length === 0 ? labels.noAlbums : labels.noMatch}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-stack-md">
            {visible.map((album) => (
              <div
                key={album.id}
                className="bg-surface rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-outline-variant/10 flex flex-col group"
              >
                <button type="button" onClick={() => setSelected(album)} className="relative h-48 w-full overflow-hidden text-left bg-surface-variant">
                  {album.cover?.resourceType === "video" ? (
                    <video preload="metadata" src={album.cover.src} className="w-full h-full object-cover" muted />
                  ) : (
                    album.cover && (
                      <img
                        src={album.cover.src}
                        alt={album.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                      />
                    )
                  )}
                  {(album.category || album.id === "__all") && (
                    <span className="absolute top-3 left-3 px-3 py-1 bg-secondary-container/90 text-on-secondary-container font-label-md text-[10px] uppercase tracking-wide rounded-full backdrop-blur-sm capitalize">
                      {album.category?.name || labels.all}
                    </span>
                  )}
                  <span className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 text-white text-[11px] rounded-full">
                    {album.photos.length} {labels.photos}
                  </span>
                </button>

                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="font-headline-sm text-headline-sm text-primary mb-1">{album.name}</h3>
                  {album.description && <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mb-4">{album.description}</p>}
                  <button
                    type="button"
                    onClick={() => setSelected(album)}
                    className="mt-auto flex items-center justify-between text-primary font-label-md text-label-md hover:text-secondary transition-colors"
                  >
                    <span>{labels.viewAlbum}</span>
                    <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ───────────────────────── Inside an album ─────────────────────────
  return (
    <div>
      <button
        type="button"
        onClick={() => setSelected(null)}
        className="flex items-center gap-1 text-primary hover:text-secondary transition-colors font-label-md text-label-md uppercase tracking-wider mb-stack-md"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        {labels.allAlbums}
      </button>

      <div className="border-b border-outline-variant pb-2 mb-stack-md">
        <h2 className="font-headline-lg text-headline-lg text-primary flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary">celebration</span>
          {selected.name}
        </h2>
        {selected.description && <p className="font-body-md text-body-md text-on-surface-variant mt-1 whitespace-pre-line">{selected.description}</p>}
      </div>

      <div className="masonry-grid">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIndex(i)}
            onContextMenu={(e) => e.preventDefault()}
            className="masonry-item relative group rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(26,43,76,0.06)] text-left cursor-zoom-in"
          >
            {item.resourceType === "video" ? (
              <video preload="metadata" src={item.src} className="w-full h-auto object-cover" muted controlsList="nodownload" />
            ) : (
              <img
                className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500"
                alt={item.caption || selected.name}
                src={item.src}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            )}
            {item.caption && (
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-stack-sm">
                <h3 className="font-headline-sm text-headline-sm text-on-primary">{item.caption}</h3>
              </div>
            )}
          </button>
        ))}
      </div>

      {lightboxItem && (
        <div className="dialog-backdrop fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 md:p-10" onClick={() => setLightboxIndex(null)}>
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 md:top-6 md:right-6 text-white/80 hover:text-white w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Close"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
          {items.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((i) => (i - 1 + items.length) % items.length);
                }}
                className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 text-white w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25"
              >
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((i) => (i + 1) % items.length);
                }}
                className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 text-white w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25"
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </>
          )}

          <div className="max-w-[90vw] max-h-[85vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}>
            {lightboxItem.resourceType === "video" ? (
              <video preload="metadata" src={lightboxItem.src} className="max-w-full max-h-[80vh] rounded-lg" controls controlsList="nodownload" autoPlay />
            ) : (
              <img src={lightboxItem.src} alt={lightboxItem.caption || selected.name} className="max-w-full max-h-[80vh] object-contain rounded-lg select-none" draggable={false} />
            )}
            <p className="text-white/90 font-body-sm text-body-sm mt-3 text-center">
              {lightboxItem.caption}
              <span className="text-white/50 ml-2">
                {lightboxIndex + 1} / {items.length}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
