"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

/**
 * Bottom tab bar for the student and admin portals on phones (below md).
 * The first `primaryCount` links are tabs; any others go in a "More" sheet
 * together with Sign out.
 */
export default function PortalMobileNav({ links, primaryCount = 4, isActive }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const primary = links.slice(0, primaryCount);
  const extra = links.slice(primaryCount);
  const extraActive = extra.some((l) => isActive(pathname, l.href));

  return (
    <>
      {open && (
        <div className="md:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="More options">
          <button
            type="button"
            aria-label="Close menu"
            className="sheet-backdrop absolute inset-0 bg-primary/40"
            onClick={() => setOpen(false)}
          />
          <div className="sheet-panel absolute bottom-0 left-0 right-0 bg-surface-container-lowest rounded-t-2xl p-4 pb-24 shadow-[0_-8px_30px_rgba(26,43,76,0.18)]">
            <div className="w-10 h-1 rounded-full bg-outline-variant mx-auto mb-4" />
            <div className="space-y-1">
              {extra.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl ${
                      active ? "bg-secondary-container text-on-secondary-container font-semibold" : "text-on-surface hover:bg-surface-container"
                    }`}
                  >
                    <span className="material-symbols-outlined">{link.icon}</span>
                    {link.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-error hover:bg-error-container/40"
              >
                <span className="material-symbols-outlined">logout</span>
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Portal navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest border-t border-outline-variant/40 shadow-[0_-4px_20px_rgba(26,43,76,0.08)] pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="flex justify-around">
          {primary.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <li key={link.href} className="flex-1">
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-label-md ${
                    active ? "text-primary" : "text-on-surface-variant"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[22px] px-4 py-0.5 rounded-full ${active ? "bg-secondary-container" : ""}`}
                    style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    {link.icon}
                  </span>
                  {link.short || link.label}
                </Link>
              </li>
            );
          })}
          <li className="flex-1">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className={`w-full flex flex-col items-center gap-0.5 py-2 text-[11px] font-label-md ${
                open || extraActive ? "text-primary" : "text-on-surface-variant"
              }`}
            >
              <span className={`material-symbols-outlined text-[22px] px-4 py-0.5 rounded-full ${extraActive ? "bg-secondary-container" : ""}`}>
                {extra.length ? "menu" : "logout"}
              </span>
              {extra.length ? "More" : "Sign out"}
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
