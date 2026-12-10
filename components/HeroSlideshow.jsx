"use client";

import { useState, useEffect } from "react";
import { bannerSrcSet, bannerUrl, deliveryUrl } from "@/lib/content/images";

const INTERVAL_MS = 20000; // 20 seconds per photo

/** Cross-fading background photos. `images` is a list of Cloudinary URLs (chosen in Content Management). */
export default function HeroSlideshow({ images = [], alt = "Pax Romana GCTU students on campus" }) {
  const [index, setIndex] = useState(0);
  const count = images.length;

  useEffect(() => {
    setIndex(0);
    if (count < 2) return;
    const interval = setInterval(() => setIndex((prev) => (prev + 1) % count), INTERVAL_MS);
    return () => clearInterval(interval);
  }, [count, images.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="relative w-full h-full overflow-hidden bg-primary-container">
      {images.map((src, i) => (
        <img
          key={src}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1500ms] ease-in-out motion-reduce:transition-none ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
          alt={i === index ? alt : ""}
          aria-hidden={i !== index}
          src={bannerUrl(src)}
          srcSet={bannerSrcSet(src)}
          sizes="100vw"
          // If a resized version fails, fall back to the plain photo once.
          onError={(e) => {
            const img = e.currentTarget;
            if (img.dataset.fallback) return;
            img.dataset.fallback = "1";
            img.removeAttribute("srcset");
            img.src = deliveryUrl(src);
          }}
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : "low"}
          decoding="async"
        />
      ))}
    </div>
  );
}
