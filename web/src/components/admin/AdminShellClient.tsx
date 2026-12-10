"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { AgencyRole } from "@/lib/admin/auth";
import { AdminLogo } from "./AdminLogo";
import { IconDashboard, IconHistory, IconLeads, IconLogout, IconProfessionalAudit } from "./AdminIcons";
import { AdminUserMenu } from "./AdminUserMenu";
import { AdminWorkspaceProvider } from "./AdminWorkspaceProvider";

const NAV: { href: string; label: string; Icon: typeof IconDashboard; adminOnly?: boolean }[] = [
  { href: "/admin/", label: "סקירה כללית", Icon: IconDashboard },
  { href: "/admin/leads/", label: "ניהול פניות", Icon: IconLeads },
  { href: "/admin/professional-audit/", label: "בדיקה מקצועית", Icon: IconProfessionalAudit, adminOnly: true },
  { href: "/admin/history/", label: "היסטוריית בדיקות", Icon: IconHistory },
];

type Props = {
  role: AgencyRole;
  canEdit: boolean;
  displayName: string | null;
  email: string | null;
  showPreviewBadge: boolean;
  children: React.ReactNode;
};

export function AdminShellClient({ role, canEdit, displayName, email, showPreviewBadge, children }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="admin-app" dir="rtl">
      <header className="admin-topbar">
        <div className="admin-topbar-start">
          <button
            type="button"
            className="admin-menu-btn"
            aria-label={open ? "סגור תפריט" : "פתח תפריט"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="admin-menu-icon" aria-hidden />
          </button>
          <Link href="/admin/" className="admin-topbar-logo-link" prefetch={false}>
            <AdminLogo compact />
          </Link>
          {showPreviewBadge ? <span className="admin-env-badge">Preview</span> : null}
        </div>
        <AdminUserMenu displayName={displayName} email={email} role={role} />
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
              const Icon = item.Icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`admin-nav-link${active ? " is-active" : ""}`}
                  prefetch={false}
                  onClick={() => setOpen(false)}
                >
                  <Icon className="admin-nav-link__icon" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <hr className="admin-sidebar-divider" />
          <p className="admin-sidebar-label admin-sidebar-label--account">חשבון</p>
          <form action="/api/admin/logout/" method="post" className="admin-logout-form">
            <button type="submit" className="admin-nav-link admin-nav-link--button admin-nav-link--logout">
              <IconLogout className="admin-nav-link__icon" />
              <span>התנתקות</span>
            </button>
          </form>
        </aside>

        <main className="admin-main">
          <div className="admin-main-inner">
            <AdminWorkspaceProvider canEdit={canEdit}>{children}</AdminWorkspaceProvider>
          </div>
        </main>
      </div>
    </div>
  );
}