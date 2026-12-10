"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { AgencyRole } from "@/lib/admin/auth";
import { IconChevronDown } from "./AdminIcons";

type Props = {
  displayName: string | null;
  email: string | null;
  role: AgencyRole;
};

function initials(displayName: string | null, email: string | null): string {
  const base = displayName?.trim() || email?.split("@")[0] || "מ";
  const parts = base.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  return base.slice(0, 2).toUpperCase();
}

export function AdminUserMenu({ displayName, email, role }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const roleLabel = role === "admin" ? "מנהל מערכת" : "צפייה בלבד";

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div className="admin-user-menu" ref={rootRef}>
      <button
        type="button"
        className="admin-user-menu__trigger"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="admin-user-menu__avatar" aria-hidden>
          {initials(displayName, email)}
        </span>
        <span className="admin-user-menu__meta">
          <span className="admin-user-menu__name">{displayName ?? "משתמש"}</span>
          <span className="admin-user-menu__role">{roleLabel}</span>
        </span>
        <IconChevronDown className="admin-user-menu__chevron" />
      </button>
      {open ? (
        <div className="admin-user-menu__panel" role="menu">
      <Link className="admin-user-menu__item" href="/admin/account/" role="menuitem" onClick={() => setOpen(false)}>
        החשבון שלי
      </Link>
      <Link
        className="admin-user-menu__item"
        href="/admin/account/password/"
        role="menuitem"
        onClick={() => setOpen(false)}
      >
        שינוי סיסמה
      </Link>
      <form action="/api/admin/logout/" method="post" className="admin-user-menu__logout">
        <button type="submit" className="admin-user-menu__item admin-user-menu__item--danger" role="menuitem">
          התנתקות
        </button>
      </form>
        </div>
      ) : null}
    </div>
  );
}