"use client";

import { useState, useEffect } from "react";

const images = [
  {
    src: "https://res.cloudinary.com/kt01xwkt/image/upload/v1786045323/IMG_4103_yryd6h.jpg",
    alt: "A warm, vibrant photograph of a diverse group of university students in academic and semi-formal attire, gathered together outdoors on a sunny campus.",
  },
  {
    src: "https://res.cloudinary.com/kt01xwkt/image/upload/v1786045322/IMG_4025_lao7yo.jpg",
    alt: "University students on campus",
  },
  {
    src: "https://res.cloudinary.com/kt01xwkt/image/upload/v1786045321/WhatsApp_Image_2026-08-06_at_19.40.35_iuqrdl.jpg",
    alt: "University students on campus",
  },
  {
    src: "https://res.cloudinary.com/kt01xwkt/image/upload/v1786070987/98f2c3060de55249e2aeda9fa3df4c61_Original_jgqnfb.jpg",
    alt: "University students on campus",
  },
];

export default function HeroSlideshow() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 20000); // 20 seconds per image
    return () => clearInterval(interval);
  }, []);

  return (
   <div className="relative w-full h-full overflow-hidden">
  {images.map((img, i) => (
    <img
      key={img.src}
      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-2000 ease-in-out ${
        i === index ? "opacity-100" : "opacity-0"
      }`}
      alt={img.alt}
      data-alt={img.alt}
      src={img.src}
    />
  ))}
</div>
  );
}