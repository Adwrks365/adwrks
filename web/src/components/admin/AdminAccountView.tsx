"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminPageHeader } from "./AdminPageHeader";

type Account = {
  email: string | null;
  displayName: string | null;
  roleLabel: string;
  deploymentLabel: string;
  laneAligned: boolean;
};

export function AdminAccountView() {
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/admin/account/")
      .then((r) => r.json())
      .then((json) => {
        if (!json.ok) setError(true);
        else setAccount(json);
      })
      .catch(() => setError(true));
  }, []);

  return (
    <div className="admin-page">
      <AdminPageHeader title="החשבון שלי" subtitle="פרטי התחברות והרשאות — לקריאה בלבד." />
      <div className="admin-panel">
        {error ? (
          <p className="admin-lead">לא ניתן לטעון את פרטי החשבון.</p>
        ) : !account ? (
          <p className="admin-lead" aria-busy="true">
            טוען...
          </p>
        ) : (
          <dl className="admin-detail-grid">
            <div className="admin-detail-row">
              <dt>שם תצוגה</dt>
              <dd>{account.displayName ?? "—"}</dd>
            </div>
            <div className="admin-detail-row">
              <dt>אימייל</dt>
              <dd dir="ltr">{account.email ?? "—"}</dd>
            </div>
            <div className="admin-detail-row">
              <dt>תפקיד</dt>
              <dd>{account.roleLabel}</dd>
            </div>
            <div className="admin-detail-row">
              <dt>סביבת עבודה</dt>
              <dd>
                {account.deploymentLabel}
                {!account.laneAligned ? (
                  <span className="admin-alert admin-alert--error" style={{ marginTop: "0.5rem", display: "block" }}>
                    פרופיל המשתמש אינו תואם לסביבת הפריסה.
                  </span>
                ) : null}
              </dd>
            </div>
          </dl>
        )}
        <div className="admin-panel-footer admin-panel-footer--split">
          <Link href="/admin/account/password/" className="admin-btn admin-btn--primary">
            שינוי סיסמה
          </Link>
          <form action="/api/admin/logout/" method="post">
            <button type="submit" className="admin-btn admin-btn--ghost">
              התנתקות
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}