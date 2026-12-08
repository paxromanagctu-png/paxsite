"use client";

import { usePathname } from "next/navigation";
import MotionEffects from "@/components/MotionEffects";

// A gentle fade-in on each page (CSS only, see .page-enter in globals.css).
// Re-keyed by path so the animation runs on every navigation; no exit delay.
export default function PageTransition({ children }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-enter">
      {children}
      <MotionEffects reveal />
    </div>
  );
}
