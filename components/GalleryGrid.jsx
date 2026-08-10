"use client";

import { useState, useMemo, useEffect } from "react";

const categories = ["all", "spiritual", "social", "academic"];

export default function GalleryGrid({ media }) {
  const [filter, setFilter] = useState("all");
  const [lightboxItem, setLightboxItem] = useState(null);

  const filtered = filter === "all" ? media : media.filter((m) => m.category === filter);

  const grouped = useMemo(() => {
    const groups = {};
    filtered.forEach((item) => {
      const key = item.eventName || "Other Moments";
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  }, [filtered]);

  // Close lightbox on Escape, lock page scroll while it's open
  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxItem]);

  return (
    <>
      <div className="flex flex-wrap justify-center gap-base mb-stack-lg">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full font-label-md text-label-md border transition-colors capitalize ${
              filter === cat
                ? "bg-secondary-container/30 text-primary border-secondary/20"
                : "bg-surface text-on-surface-variant border-outline-variant hover:bg-surface-variant"
            }`}
          >
            {cat === "all" ? "All Moments" : cat}
          </button>
        ))}
      </div>

      {Object.keys(grouped).length === 0 ? (
        <p className="text-center text-on-surface-variant py-stack-lg">No photos in this category yet.</p>
      ) : (
        Object.entries(grouped).map(([eventName, items]) => (
          <section key={eventName} className="mb-stack-lg">
            <h2 className="font-headline-lg text-headline-lg text-primary border-b border-outline-variant pb-2 mb-stack-md flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">celebration</span>
              {eventName}
            </h2>
            <div className="masonry-grid">
              {items.map((item) => (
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
                      alt={item.caption || eventName}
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
          </section>
        ))
      )}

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
                alt={lightboxItem.caption || lightboxItem.eventName}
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
    </>
  );
}