"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import PortalMobileNav from "@/components/PortalMobileNav";

const links = [
  { href: "/portal/student", label: "Dashboard", icon: "dashboard" },
  { href: "/portal/student/announcements", label: "Announcements", short: "News", icon: "campaign" },
  { href: "/portal/student/payments", label: "Payments", icon: "payments" },
  { href: "/portal/student/profile", label: "Profile", icon: "account_circle" },
];

function isActive(pathname, href) {
  if (href === "/portal/student") return pathname === href;
  return pathname === href || pathname.startsWith(href + "/");
}

export default function StudentSidebar() {
  const pathname = usePathname();

  return (
    <>
    <PortalMobileNav links={links} primaryCount={4} isActive={isActive} />
    <nav className="bg-surface-container-low dark:bg-primary-container text-primary dark:text-primary-fixed font-body-md text-body-md h-screen w-64 fixed left-0 top-0 border-r border-outline-variant dark:border-primary shadow-md hidden md:flex flex-col p-base space-y-stack-sm z-40">
      <div className="px-4 py-6 mb-4">
        <h1 className="font-headline-sm text-headline-sm text-primary dark:text-primary-fixed italic mb-2">
          Student Portal
        </h1>
        <p className="text-on-surface-variant font-body-sm text-body-sm">Pax Romana GCTU</p>
      </div>

      <div className="flex-1 space-y-2 px-2">
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={
                active
                  ? "bg-secondary-container dark:bg-secondary text-on-secondary-container dark:text-on-secondary rounded-xl font-semibold flex items-center px-4 py-3 transition-transform active:translate-x-1"
                  : "text-on-surface-variant dark:text-on-primary-container hover:bg-surface-variant dark:hover:bg-primary flex items-center px-4 py-3 rounded-xl transition-all duration-200"
              }
            >
              <span className="material-symbols-outlined mr-3">{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </div>

      <div className="px-4 pb-6 space-y-4">
        <Link
          href="/portal/student/payments"
          className="w-full block text-center bg-primary text-on-primary font-label-md text-label-md py-3 rounded-lg shadow-sm hover:bg-primary/90 transition-colors"
        >
          Make Payment
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full text-on-surface-variant dark:text-on-primary-container hover:bg-surface-variant dark:hover:bg-primary flex items-center px-4 py-3 rounded-xl transition-all duration-200"
        >
          <span className="material-symbols-outlined mr-3">logout</span>
          Logout
        </button>
      </div>
    </nav>
    </>
  );
}
