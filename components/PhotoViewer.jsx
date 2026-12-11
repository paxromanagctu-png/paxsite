"use client";

// Full-screen photo/video viewer for the public gallery.
// Rendered into <body> (a portal), so page animations that use transforms can't
// trap it inside a section: it always covers the whole screen, above the menus.
// Sideways swipes are kept for the viewer (touch-action), so a swipe to the
// previous photo isn't taken by the browser as "go back a page".
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { sizedUrl, thumbnailUrl } from "@/lib/content/images";

// Big enough for a full-screen photo on a phone or laptop, far smaller than the camera original.
const VIEW_WIDTH = 1600;
const SWIPE_PX = 50;
const CLOSE_MS = 220; // matches .viewer-closing in globals.css
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function PhotoViewer({ items, index, title = "", onIndex, onClose }) {
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [dir, setDir] = useState(0); // 0 = just opened, 1 = next, -1 = previous (picks the animation)
  const [closing, setClosing] = useState(false);
  const closeRef = useRef(null);
  const stripRef = useRef(null);
  const touch = useRef(null);
  const swipedAt = useRef(0); // a swipe must not also count as a tap that closes
  const count = items.length;
  const item = items[index];
  const loaded = loadedSrc === item?.src;
  const go = (step) => {
    setDir(step);
    onIndex((index + step + count) % count);
  };
  const jump = (i) => {
    if (i === index) return;
    setDir(i > index ? 1 : -1);
    onIndex(i);
  };
  // Fade out first, then let the gallery remove the viewer.
  const close = () => {
    if (closing) return;
    if (reducedMotion()) return onClose();
    setClosing(true);
    setTimeout(onClose, CLOSE_MS);
  };

  // Keyboard, scroll lock, focus (restored to the photo that was tapped on close).
  useEffect(() => {
    const before = document.activeElement;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" && count > 1) go(1);
      else if (e.key === "ArrowLeft" && count > 1) go(-1);
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, [index, count, closing]); // eslint-disable-line react-hooks/exhaustive-deps

  // New photo: load its neighbours ahead, and keep its thumbnail in view.
  useEffect(() => {
    for (const step of [1, -1]) {
      const next = items[(index + step + count) % count];
      if (next && next.resourceType !== "video") new Image().src = sizedUrl(next.src, VIEW_WIDTH);
    }
    stripRef.current?.querySelector(`[data-i="${index}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!item) return null;

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touch.current || count < 2) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      swipedAt.current = Date.now();
      go(dx < 0 ? 1 : -1);
    } else if (dy > SWIPE_PX * 2 && Math.abs(dy) > Math.abs(dx)) close(); // swipe down closes
  };
  const onBackdropClick = () => {
    if (Date.now() - swipedAt.current > 400) close();
  };

  const arrow = "hidden md:flex absolute top-1/2 -translate-y-1/2 z-10 w-12 h-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ? `${title}: photo ${index + 1} of ${count}` : `Photo ${index + 1} of ${count}`}
      className={`fixed inset-0 z-[100] flex flex-col overscroll-contain [touch-action:pan-y_pinch-zoom] bg-[#060b17]/95 backdrop-blur-sm text-white ${closing ? "viewer-closing" : "viewer-open"}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 px-4 md:px-6 h-16 shrink-0">
        <div className="min-w-0 font-body-sm text-body-sm">
          <span className="font-semibold tabular-nums">
            {index + 1} / {count}
          </span>
          {title && <span className="text-white/60 ml-3 truncate">{title}</span>}
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close"
          className="w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      {/* Photo: tap the dark area around it to close */}
      <div className="photo-stage relative flex-1 min-h-0 flex items-center justify-center px-2 md:px-20" onClick={onBackdropClick} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {count > 1 && (
          <button type="button" aria-label="Previous photo" onClick={(e) => (e.stopPropagation(), go(-1))} className={`${arrow} left-4 md:left-6`}>
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
        )}

        {!loaded && item.resourceType !== "video" && (
          <span className="absolute w-10 h-10 rounded-full border-2 border-white/20 border-t-white animate-spin" aria-hidden="true" />
        )}

        {item.resourceType === "video" ? (
          <video
            key={item.id}
            src={item.src}
            controls
            autoPlay
            playsInline
            controlsList="nodownload"
            onClick={(e) => e.stopPropagation()}
            className={`max-w-full max-h-full rounded-lg shadow-2xl photo-enter-${dir}`}
          />
        ) : (
          <img
            key={item.id}
            src={sizedUrl(item.src, VIEW_WIDTH)}
            alt={item.caption || title}
            draggable={false}
            // Already in the browser's cache? Then it's loaded at once (onLoad can be missed).
            ref={(el) => el?.complete && el.naturalWidth && loadedSrc !== item.src && setLoadedSrc(item.src)}
            onLoad={() => setLoadedSrc(item.src)}
            onClick={(e) => e.stopPropagation()}
            className={`max-w-full max-h-full object-contain rounded-lg shadow-2xl select-none photo-enter-${dir} transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        )}

        {count > 1 && (
          <button type="button" aria-label="Next photo" onClick={(e) => (e.stopPropagation(), go(1))} className={`${arrow} right-4 md:right-6`}>
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        )}
      </div>

      {/* Caption and thumbnails */}
      <div className="shrink-0 px-4 md:px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <p className="text-center font-body-md text-body-md text-white/90 min-h-[1.5rem] max-w-3xl mx-auto">{item.caption}</p>
        {count > 1 && (
          <div ref={stripRef} className="mt-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* w-max + mx-auto: centred when the thumbnails fit, scrollable when they don't */}
            <div className="flex gap-2 w-max mx-auto px-1 py-1">
            {items.map((p, i) => (
              <button
                key={p.id}
                data-i={i}
                type="button"
                onClick={() => jump(i)}
                aria-label={`Photo ${i + 1}`}
                aria-current={i === index}
                className={`relative shrink-0 w-14 h-14 md:w-16 md:h-16 rounded-md overflow-hidden transition-all ${
                  i === index ? "ring-2 ring-secondary-container opacity-100" : "opacity-50 hover:opacity-90"
                }`}
              >
                {p.resourceType === "video" ? (
                  <span className="w-full h-full flex items-center justify-center bg-white/10">
                    <span className="material-symbols-outlined">play_circle</span>
                  </span>
                ) : (
                  <img src={thumbnailUrl(p.src, 128)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" draggable={false} />
                )}
              </button>
            ))}
            </div>
          </div>
        )}
        {count > 1 && <p className="md:hidden mt-2 text-center text-[11px] text-white/40">Swipe to see more · swipe down to close</p>}
      </div>
    </div>,
    document.body,
  );
}
