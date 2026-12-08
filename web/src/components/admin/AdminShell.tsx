import Link from "next/link";
import type { AgencyRole } from "@/lib/admin/auth";

const NAV: { href: string; label: string; adminOnly?: boolean }[] = [
  { href: "/admin/", label: "סקירה כללית" },
  { href: "/admin/leads/", label: "לידים" },
  { href: "/admin/pro-audit/", label: "בדיקה מקצועית חדשה", adminOnly: true },
  { href: "/admin/history/", label: "היסטוריית בדיקות" },
  { href: "/admin/reports/", label: "דוחות" },
  { href: "/admin/usage/", label: "שימוש ותקציב" },
  { href: "/admin/settings/", label: "הגדרות" },
];

type AdminShellProps = {
  role: AgencyRole;
  displayName: string | null;
  children: React.ReactNode;
};

export function AdminShell({ role, displayName, children }: AdminShellProps) {
  return (
    <div className="admin-shell" dir="rtl">
      <aside className="admin-sidebar" aria-label="תפריט ניהול">
        <p className="mb-3 text-sm font-bold text-white">ADWRKS 365 · Admin</p>
        <p className="mb-4 text-xs text-slate-400">
          {displayName ?? "מנהל"} · {role === "admin" ? "מנהל מערכת" : "צפייה בלבד"}
        </p>
        <nav className="flex flex-col gap-1">
          {NAV.filter((item) => !item.adminOnly || role === "admin").map((item) => (
            <Link key={item.href} href={item.href} className="admin-nav-link" prefetch={false}>
              {item.label}
            </Link>
          ))}
        </nav>
        <form action="/api/admin/logout/" method="post" className="mt-6">
          <button type="submit" className="admin-nav-link w-full text-start">
            התנתקות
          </button>
        </form>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}