"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { AgencyRole } from "@/lib/admin/auth";

const NAV: { href: string; label: string; adminOnly?: boolean }[] = [
  { href: "/admin/", label: "סקירה כללית" },
  { href: "/admin/leads/", label: "ניהול פניות" },
  { href: "/admin/history/", label: "היסטוריית בדיקות" },
];

type Props = {
  role: AgencyRole;
  displayName: string | null;
  children: React.ReactNode;
};

export function AdminShellClient({ role, displayName, children }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const crumbs =
    pathname === "/admin/" || pathname === "/admin"
      ? "סקירה כללית"
      : pathname.startsWith("/admin/leads")
        ? "ניהול פניות"
        : pathname.startsWith("/admin/history")
          ? "היסטוריית בדיקות"
          : "מערכת ניהול";

  return (
    <div className="admin-app" dir="rtl">
      <header className="admin-topbar">
        <button
          type="button"
          className="admin-menu-btn"
          aria-label="תפריט"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden>☰</span>
        </button>
        <div className="admin-topbar-brand">
          <span className="admin-topbar-logo">ADWRKS 365</span>
          <span className="admin-topbar-sub">מערכת ניהול</span>
        </div>
        <div className="admin-topbar-user">
          <span>{displayName ?? "מנהל"}</span>
          <span className="admin-topbar-role">{role === "admin" ? "מנהל מערכת" : "צפייה"}</span>
        </div>
      </header>

      <div className={`admin-layout ${open ? "admin-layout--nav-open" : ""}`.trim()}>
        <aside className="admin-sidebar" aria-label="תפריט ניהול">
          <nav className="admin-nav">
            {NAV.filter((item) => !item.adminOnly || role === "admin").map((item) => {
              const active =
                item.href === "/admin/"
                  ? pathname === "/admin/" || pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`admin-nav-link${active ? " is-active" : ""}`}
                  prefetch={false}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <form action="/api/admin/logout/" method="post" className="admin-logout-form">
            <button type="submit" className="admin-nav-link admin-nav-link--button">
              התנתקות
            </button>
          </form>
        </aside>

        <main className="admin-main">
          <nav className="admin-breadcrumbs" aria-label="מיקום בעמוד">
            {crumbs}
          </nav>
          {children}
        </main>
      </div>
    </div>
  );
}