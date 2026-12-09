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

function pageTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname === "/admin/" || pathname === "/admin") {
    return { title: "סקירה כללית", subtitle: "מערכת הניהול" };
  }
  if (pathname.startsWith("/admin/leads")) {
    return { title: "ניהול פניות", subtitle: "מעקב וסטטוסים" };
  }
  if (pathname.startsWith("/admin/history")) {
    return { title: "היסטוריית בדיקות", subtitle: "ארכיון הרצות" };
  }
  return { title: "מערכת ניהול", subtitle: "ADWRKS 365" };
}

export function AdminShellClient({ role, displayName, children }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { title, subtitle } = pageTitle(pathname);

  return (
    <div className="admin-app" dir="rtl">
      <header className="admin-topbar">
        <div className="admin-topbar-start">
          <button
            type="button"
            className="admin-menu-btn"
            aria-label="תפריט"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="admin-menu-icon" aria-hidden />
          </button>
          <div className="admin-topbar-brand">
            <span className="admin-topbar-logo">
              ADWRKS <span className="admin-topbar-logo-accent">365</span>
            </span>
            <span className="admin-topbar-screen">
              {title}
              <span className="admin-topbar-screen-sub">{subtitle}</span>
            </span>
          </div>
        </div>
        <div className="admin-topbar-user">
          <span className="admin-topbar-user-name">{displayName ?? "מנהל"}</span>
          <span className="admin-topbar-role">{role === "admin" ? "מנהל מערכת" : "צפייה בלבד"}</span>
        </div>
      </header>

      <div className={`admin-layout ${open ? "admin-layout--nav-open" : ""}`.trim()}>
        {open ? (
          <button
            type="button"
            className="admin-sidebar-backdrop"
            aria-label="סגור תפריט"
            onClick={() => setOpen(false)}
          />
        ) : null}
        <aside className="admin-sidebar" aria-label="תפריט ניהול">
          <p className="admin-sidebar-label">ניווט</p>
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
          <div className="admin-main-inner">{children}</div>
        </main>
      </div>
    </div>
  );
}