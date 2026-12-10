"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminGet } from "./admin-fetch";
import { AdminPageHeader } from "./AdminPageHeader";

type RunRow = {
  check_id: string;
  website_url: string;
  status: string;
  result_json: {
    executiveSummary?: string;
    findings?: string[];
    recommendations?: string[];
    isMockData?: boolean;
    modules?: { moduleId: string; status: string; summary: string }[];
  } | null;
  created_at: string;
};

export function AdminProfessionalAuditResult({ checkId }: { checkId: string }) {
  const [run, setRun] = useState<RunRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await adminGet<{ run: RunRow }>(
        `/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/`,
      );
      if (res.ok) setRun(res.data.run);
      setLoading(false);
    })();
  }, [checkId]);

  if (loading) return <p className="admin-muted">טוען תוצאות…</p>;
  if (!run) return <p className="admin-muted">לא נמצאה בדיקה.</p>;

  const report = run.result_json;

  return (
    <div>
      <AdminPageHeader title="תוצאות בדיקה מקצועית" subtitle={run.website_url} />
      {report?.isMockData ? (
        <p className="admin-env-badge" style={{ marginBottom: "1rem" }}>
          נתוני mock — לא Production
        </p>
      ) : null}
      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">סיכום מנהלים</h2>
        <p>{report?.executiveSummary ?? "—"}</p>
      </section>
      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">מודולים</h2>
        <ul>
          {(report?.modules ?? []).map((m) => (
            <li key={m.moduleId}>
              <strong>{m.moduleId}</strong> — {m.status}: {m.summary}
            </li>
          ))}
        </ul>
      </section>
      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">ממצאים והמלצות</h2>
        <h3>ממצאים</h3>
        <ul>{(report?.findings ?? []).map((f) => <li key={f}>{f}</li>)}</ul>
        <h3>המלצות</h3>
        <ul>{(report?.recommendations ?? []).map((r) => <li key={r}>{r}</li>)}</ul>
      </section>
      <Link href="/admin/professional-audit/" className="admin-btn admin-btn--ghost">
        בדיקה חדשה
      </Link>
    </div>
  );
}