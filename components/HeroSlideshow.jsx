"use client";

import { useState, useEffect } from "react";

const INTERVAL_MS = 20000; // 20 seconds per photo

/** Cross-fading background photos. `images` is a list of URLs (chosen in Content Management). */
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
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-2000 ease-in-out ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
          alt={i === index ? alt : ""}
          aria-hidden={i !== index}
          src={src}
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : "low"}
          decoding="async"
        />
      ))}
    </div>
  );
}
