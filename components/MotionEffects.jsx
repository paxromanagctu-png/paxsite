"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Small motion touches, all CSS (see "Motion" in app/globals.css):
//  - lazy-loaded photos fade in when they finish loading (site and portal)
//  - with `reveal`: sections below the fold rise in as they scroll into view
// Renders nothing. Does nothing for people whose device asks for less motion.

const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Only lazy photos (the first, high-priority ones are already on screen), and not
// ones that manage their own visibility (the hero slideshow cross-fade).
function fadeIn(img) {
  if (img.dataset.fade || img.complete || img.loading !== "lazy" || /\bopacity-/.test(img.className)) return;
  img.dataset.fade = "1";
  img.classList.add("img-fade");
  const show = () => {
    img.classList.add("img-in");
    // Afterwards hand the photo back to its own transitions (e.g. zoom on hover).
    setTimeout(() => img.classList.remove("img-fade", "img-in"), 500);
  };
  img.addEventListener("load", show, { once: true });
  img.addEventListener("error", show, { once: true });
}

export default function MotionEffects({ reveal = false }) {
  const pathname = usePathname();

  // Photos, including ones added later (gallery albums, lists that load after the page).
  useEffect(() => {
    if (calm()) return;
    document.querySelectorAll("img").forEach(fadeIn);
    const watch = new MutationObserver((changes) => {
      for (const c of changes)
        for (const n of c.addedNodes) {
          if (n.nodeType !== 1) continue;
          if (n.tagName === "IMG") fadeIn(n);
          else n.querySelectorAll?.("img").forEach(fadeIn);
        }
    });
    watch.observe(document.body, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);

  // Sections of the public pages, set up again on every page.
  useEffect(() => {
    if (!reveal || calm() || !("IntersectionObserver" in window)) return;
    const below = [...document.querySelectorAll("main section, main [data-reveal]")].filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9);
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("reveal-in");
          seen.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of below) {
      el.classList.add("reveal");
      seen.observe(el);
    }
    return () => {
      seen.disconnect();
      for (const el of below) el.classList.remove("reveal", "reveal-in");
    };
  }, [reveal, pathname]);

  return null;
}
