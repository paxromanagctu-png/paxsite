"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import PortalMobileNav from "@/components/PortalMobileNav";

const links = [
  { href: "/portal/admin", label: "Dashboard", short: "Home", icon: "dashboard" },
  { href: "/portal/admin/approvals", label: "Member Approvals", short: "Approvals", icon: "how_to_reg" },
  { href: "/portal/admin/announcements", label: "Announcements", short: "News", icon: "campaign" },
  { href: "/portal/admin/content", label: "Content Management", short: "Content", icon: "folder" },
  { href: "/portal/admin/messages", label: "Messages", icon: "mail" },
  { href: "/portal/admin/dues", label: "Dues Management", icon: "payments" },
  { href: "/portal/admin/donations", label: "Donations", icon: "volunteer_activism" },
  { href: "/portal/admin/finance", label: "Finance", icon: "account_balance" },
  { href: "/portal/admin/audit-log", label: "Activity Log", short: "Activity", icon: "history" },
  { href: "/portal/admin/admins", label: "Admins & Password", short: "Admins", icon: "admin_panel_settings" },
];

function isActive(pathname, href) {
  if (href === "/portal/admin") return pathname === href;
  return pathname === href || pathname.startsWith(href + "/");
}

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <>
    <PortalMobileNav links={links} primaryCount={4} isActive={isActive} />
    <nav className="bg-primary h-screen w-64 fixed left-0 top-0 border-r border-outline-variant shadow-md hidden md:flex flex-col p-base space-y-stack-sm z-40">
      <div className="px-4 py-6 mb-2">
        <h1 className="font-headline-sm text-headline-sm text-secondary-fixed">Admin Portal</h1>
        <p className="text-on-primary-container font-headline-md text-headline-md">Pax Romana GCTU</p>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-1 px-2">
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={
                active
                  ? "bg-secondary-container text-on-secondary-container rounded-xl font-semibold flex items-center px-4 py-3 transition-transform active:translate-x-1"
                  : "text-on-primary hover:bg-primary-fixed-dim/10 flex items-center px-4 py-3 rounded-xl transition-all duration-200"
              }
            >
              <span className="material-symbols-outlined mr-3">{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </div>

      <div className="px-4 pb-6">
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center justify-center gap-2 border border-primary-fixed-dim/30 text-on-primary hover:bg-primary-fixed-dim/10 py-3 rounded-lg transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          Sign Out
        </button>
      </div>
    </nav>
    </>
  );
}