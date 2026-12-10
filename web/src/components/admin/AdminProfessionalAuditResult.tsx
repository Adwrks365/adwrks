"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminGet } from "./admin-fetch";
import { AdminPageHeader } from "./AdminPageHeader";

type ModuleRow = {
  moduleId: string;
  status: string;
  dataSourceLabel?: string;
  summary: string;
  limitations?: string[];
  payload?: Record<string, unknown>;
};

type RunRow = {
  check_id: string;
  website_url: string;
  status: string;
  data_lane?: string;
  lane?: string;
  result_json: {
    schemaVersion?: string;
    dataLane?: string;
    budgetLane?: string;
    report?: {
      executiveSummary?: string;
      findings?: string[];
      recommendations?: string[];
      isMockData?: boolean;
      modules?: ModuleRow[];
      costEstimateUsd?: number;
      costActualUsd?: number;
    };
    modules?: ModuleRow[];
    executiveSummary?: string;
    findings?: string[];
    recommendations?: string[];
    isMockData?: boolean;
  } | null;
  created_at: string;
};

function dataSourceBadge(label?: string) {
  switch (label) {
    case "live":
      return "Live";
    case "mock":
      return "Mock";
    case "unavailable":
      return "לא זמין";
    case "blocked_by_budget":
      return "חסום תקציב";
    default:
      return label ?? "—";
  }
}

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

  const raw = run.result_json;
  const report = raw?.report ?? raw;
  const modules = report?.modules ?? raw?.modules ?? [];
  const costActualUsd =
    raw?.report?.costActualUsd ??
    (report && "costActualUsd" in report ? (report as { costActualUsd?: number }).costActualUsd : undefined);

  return (
    <div>
      <AdminPageHeader title="תוצאות בדיקה מקצועית" subtitle={run.website_url} />
      <p className="admin-muted" style={{ marginBottom: "0.75rem" }}>
        data_lane: {run.data_lane ?? raw?.dataLane ?? "—"} · budget lane: {run.lane ?? raw?.budgetLane ?? "professional"} ·
        סטטוס: {run.status}
      </p>
      {report?.isMockData ? (
        <p className="admin-env-badge" style={{ marginBottom: "1rem" }}>
          ללא מודולים Live — Mock / חסום בלבד
        </p>
      ) : (
        <p className="admin-env-badge" style={{ marginBottom: "1rem", background: "var(--admin-success-muted, #e8f5e9)" }}>
          כולל נתוני Live ממנועים חינמיים
        </p>
      )}
      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">סיכום מנהלים</h2>
        <p>{report?.executiveSummary ?? "—"}</p>
        {typeof costActualUsd === "number" ? (
          <p className="admin-muted">עלות בפועל (mock ledger): ${costActualUsd.toFixed(2)}</p>
        ) : null}
      </section>
      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">מודולים</h2>
        <ul className="admin-module-list">
          {modules.map((m) => (
            <li key={m.moduleId} style={{ marginBottom: "1rem" }}>
              <strong>{m.moduleId}</strong> — {m.status} · {dataSourceBadge(m.dataSourceLabel)}
              <p>{m.summary}</p>
              {m.limitations?.length ? (
                <p className="admin-muted">מגבלות: {m.limitations.join(" · ")}</p>
              ) : null}
              {m.payload && Object.keys(m.payload).length > 0 ? (
                <details>
                  <summary>נתוני מודול</summary>
                  <pre dir="ltr" style={{ fontSize: "0.75rem", overflow: "auto", maxHeight: "240px" }}>
                    {JSON.stringify(m.payload, null, 2)}
                  </pre>
                </details>
              ) : null}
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