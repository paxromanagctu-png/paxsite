"use client";

import { useState, useMemo, useEffect } from "react";

export default function GalleryAlbums({ media }) {
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [innerFilter, setInnerFilter] = useState("all");
  const [lightboxItem, setLightboxItem] = useState(null);

  // Build albums grouped by eventName, each tagged with its category
  const albums = useMemo(() => {
    const groups = {};
    media.forEach((item) => {
      const key = item.eventName || "Other Moments";
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return Object.entries(groups).map(([name, items]) => ({
      name,
      items,
      category: items[0]?.category || "uncategorized",
      cover: items.find((i) => i.resourceType === "image") || items[0],
      description: items.find((i) => i.caption)?.caption || "",
      count: items.length,
    }));
  }, [media]);

  const tabs = useMemo(() => {
    const unique = [...new Set(albums.map((a) => a.category).filter(Boolean))];
    return ["all", ...unique];
  }, [albums]);

  const visibleAlbums = useMemo(() => {
    return albums.filter((a) => {
      const matchesTab = activeTab === "all" || a.category === activeTab;
      const matchesSearch = a.name.toLowerCase().includes(search.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [albums, activeTab, search]);

  const innerCategories = useMemo(() => {
    if (!selectedAlbum) return [];
    const unique = [...new Set(selectedAlbum.items.map((i) => i.category).filter(Boolean))];
    return unique.length > 1 ? ["all", ...unique] : [];
  }, [selectedAlbum]);

  const filteredItems = useMemo(() => {
    if (!selectedAlbum) return [];
    return innerFilter === "all"
      ? selectedAlbum.items
      : selectedAlbum.items.filter((i) => i.category === innerFilter);
  }, [selectedAlbum, innerFilter]);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e) => e.key === "Escape" && setLightboxItem(null);
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxItem]);

  const openAlbum = (album) => {
    setSelectedAlbum(album);
    setInnerFilter("all");
  };

  const closeAlbum = () => {
    setSelectedAlbum(null);
    setInnerFilter("all");
  };

  // ───────────────────────── Album grid (landing view) ─────────────────────────
  if (!selectedAlbum) {
    return (
      <div>
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-stack-lg">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full font-label-md text-label-md capitalize transition-colors ${
                  activeTab === tab
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-variant"
                }`}
              >
                {tab === "all" ? "All" : tab}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search albums..."
              className="w-full bg-surface border border-outline-variant rounded-full pl-10 pr-4 py-2 font-body-sm text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
            />
          </div>
        </div>

        {visibleAlbums.length === 0 ? (
          <p className="text-center text-on-surface-variant py-stack-lg">
            {albums.length === 0 ? "No albums yet." : "No albums match your search."}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-stack-md">
            {visibleAlbums.map((album) => (
              <div
                key={album.name}
                className="bg-surface rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-outline-variant/10 flex flex-col group"
              >
                <button onClick={() => openAlbum(album)} className="relative h-48 w-full overflow-hidden text-left">
                  {album.cover.resourceType === "video" ? (
                    <video src={album.cover.src} className="w-full h-full object-cover" muted />
                  ) : (
                    <img
                      src={album.cover.src}
                      alt={album.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <span className="absolute top-3 left-3 px-3 py-1 bg-secondary-container/90 text-on-secondary-container font-label-md text-[10px] uppercase tracking-wide rounded-full backdrop-blur-sm capitalize">
                    {album.category}
                  </span>
                </button>

                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="font-headline-sm text-headline-sm text-primary mb-1">{album.name}</h3>
                  {album.description && (
                    <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mb-4">
                      {album.description}
                    </p>
                  )}
                  <button
                    onClick={() => openAlbum(album)}
                    className="mt-auto flex items-center justify-between text-primary font-label-md text-label-md hover:text-secondary transition-colors"
                  >
                    <span>View album</span>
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
        onClick={closeAlbum}
        className="flex items-center gap-1 text-primary hover:text-secondary transition-colors font-label-md text-label-md uppercase tracking-wider mb-stack-md"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        All Albums
      </button>

      <h2 className="font-headline-lg text-headline-lg text-primary border-b border-outline-variant pb-2 mb-stack-md flex items-center gap-2">
        <span className="material-symbols-outlined text-secondary">celebration</span>
        {selectedAlbum.name}
      </h2>

      {innerCategories.length > 0 && (
        <div className="flex flex-wrap gap-base mb-stack-lg">
          {innerCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setInnerFilter(cat)}
              className={`px-4 py-2 rounded-full font-label-md text-label-md border transition-colors capitalize ${
                innerFilter === cat
                  ? "bg-secondary-container/30 text-primary border-secondary/20"
                  : "bg-surface text-on-surface-variant border-outline-variant hover:bg-surface-variant"
              }`}
            >
              {cat === "all" ? "All" : cat}
            </button>
          ))}
        </div>
      )}

      <div className="masonry-grid">
        {filteredItems.map((item) => (
          <button
            key={item.publicId}
            onClick={() => setLightboxItem(item)}
            onContextMenu={(e) => e.preventDefault()}
            className="masonry-item relative group rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(26,43,76,0.06)] text-left cursor-zoom-in"
          >
            {item.resourceType === "video" ? (
              <video
                src={item.src}
                className="w-full h-auto object-cover"
                muted
                onContextMenu={(e) => e.preventDefault()}
                controlsList="nodownload"
              />
            ) : (
              <img
                className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500"
                alt={item.caption || selectedAlbum.name}
                src={item.src}
                draggable={false}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-stack-sm">
              <span className="inline-block px-2 py-1 rounded bg-secondary-container/80 text-primary font-label-md text-[10px] uppercase mb-1 w-fit capitalize">
                {item.category}
              </span>
              {item.caption && (
                <h3 className="font-headline-sm text-headline-sm text-on-primary">{item.caption}</h3>
              )}
            </div>
          </button>
        ))}
      </div>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 md:p-10"
          onClick={() => setLightboxItem(null)}
        >
          <button
            onClick={() => setLightboxItem(null)}
            className="absolute top-4 right-4 md:top-6 md:right-6 text-white/80 hover:text-white w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Close"
          >
            <span className="material-symbols-outlined">close</span>
          </button>

          <div
            className="max-w-[90vw] max-h-[85vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
          >
            {lightboxItem.resourceType === "video" ? (
              <video
                src={lightboxItem.src}
                className="max-w-full max-h-[80vh] rounded-lg"
                controls
                controlsList="nodownload"
                autoPlay
                onContextMenu={(e) => e.preventDefault()}
              />
            ) : (
              <img
                src={lightboxItem.src}
                alt={lightboxItem.caption || selectedAlbum.name}
                className="max-w-full max-h-[80vh] object-contain rounded-lg select-none"
                draggable={false}
              />
            )}
            {lightboxItem.caption && (
              <p className="text-white/90 font-body-sm text-body-sm mt-3 text-center">{lightboxItem.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}