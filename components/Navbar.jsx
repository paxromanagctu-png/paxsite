"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Wording comes from Content Management → Footer & Navbar (`content`).
// `currentPath` overrides the URL for the active link (used by the admin preview).
const links = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
  { href: "/announcements", key: "events" },
  { href: "/library", key: "library" },
  { href: "/gallery", key: "gallery" },
  { href: "/portal/student", key: "portal" },
];

const mobileLinks = [
  { href: "/", key: "home", icon: "home" },
  { href: "/about", key: "about", icon: "info" },
  { href: "/library", key: "library", icon: "book" },
  { href: "/gallery", key: "gallery", icon: "event" },
  { href: "/portal/student", key: "portal", icon: "account_circle" },
];

export default function Navbar({ content: c, currentPath }) {
  const urlPath = usePathname();
  const pathname = currentPath ?? urlPath;
  const label = (key) => c[`footer-navbar.nav.${key}`];

  // "/" only matches exactly; other routes match their own path and any sub-path (e.g. /portal/student/payments)
  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      {/* Desktop top nav */}
      <nav className="fixed top-0 w-full z-50 bg-surface/80 dark:bg-primary/80 backdrop-blur-md shadow-sm border-b border-outline-variant/30 hidden md:flex">
        <div className="flex justify-between items-center px-container-padding-desktop h-20 w-full max-w-[1200px] mx-auto">
          <Link
            href="/"
            className="font-headline-sm text-headline-sm text-primary dark:text-primary-fixed italic shrink-0"
          >
            {c["footer-navbar.nav.brand"]}
          </Link>
          <div className="flex gap-stack-md font-label-md text-label-md uppercase tracking-wider">
            {links.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    active
                      ? "text-secondary dark:text-secondary-fixed-dim font-bold border-b-2 border-secondary transition-all active:scale-95"
                      : "text-on-surface-variant dark:text-on-primary-fixed-variant hover:text-secondary transition-colors duration-200 active:scale-95"
                  }
                >
                  {label(link.key)}
                </Link>
              );
            })}
          </div>
          <Link
            href="/support-us"
            className="bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider px-6 py-3 rounded-full hover:bg-primary-container transition-colors active:scale-95 shrink-0"
          >
            {c["footer-navbar.nav.support"]}
          </Link>
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 w-full z-50 bg-surface border-t border-outline-variant/30 flex md:hidden justify-around items-center h-16 px-container-padding-mobile pb-safe shadow-[0_-4px_20px_rgba(26,43,76,0.06)]">
        {mobileLinks.map((link) => {
          const active = isActive(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={
                active
                  ? "flex flex-col items-center justify-center w-full h-full text-secondary"
                  : "flex flex-col items-center justify-center w-full h-full text-on-surface-variant hover:text-primary transition-colors"
              }
            >
              <span
                className="material-symbols-outlined"
                style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {link.icon}
              </span>
              <span className={active ? "text-[10px] font-semibold mt-1" : "text-[10px] font-medium mt-1"}>
                {label(link.key)}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}