"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatAdminDateTime } from "@/lib/admin/format-admin-datetime";

type Run = {
  check_id: string;
  tool_id: string;
  website_url: string;
  status: string;
  created_at: string;
  completed_at: string | null;
  lead_id: string | null;
  data_lane?: string;
  components?: string[] | unknown;
  cost_micros?: number;
  result_json?: {
    input?: { businessName?: string };
    report?: { isMockData?: boolean };
    modules?: { dataSourceLabel?: string }[];
  } | null;
};

function moduleList(components: unknown): string {
  if (Array.isArray(components)) return components.join(", ");
  return "—";
}

function liveLabel(run: Run): string {
  if (run.tool_id !== "professional_audit") return "—";
  const mods = run.result_json?.modules ?? [];
  const liveAny = mods.some((m) => m.dataSourceLabel === "live");
  if (liveAny) return "Live";
  if (run.result_json?.report?.isMockData === true) return "Mock";
  return run.status === "pending" || run.status === "running" ? "בתהליך" : "—";
}

export function AdminCheckHistory({ storeEnabled }: { storeEnabled: boolean }) {
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!storeEnabled) {
      setLoading(false);
      return;
    }
    fetch("/api/admin/check-runs/")
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setRuns(json.runs ?? []);
      })
      .finally(() => setLoading(false));
  }, [storeEnabled]);

  return (
    <div className="admin-card">
      <h1 className="admin-h1">היסטוריית בדיקות</h1>
      <p className="admin-lead">
        היסטוריית הרצות שנשמרו — פתיחת תוצאות אינה מפעילה סריקה חדשה.
      </p>

      {!storeEnabled ? (
        <div className="admin-empty">אין גישה לנתוני היסטוריה בסביבה זו.</div>
      ) : loading ? (
        <div className="admin-empty">טוען…</div>
      ) : runs.length === 0 ? (
        <div className="admin-empty">אין עדיין רשומות בדיקה.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>תאריך</th>
                <th>אתר</th>
                <th>עסק</th>
                <th>כלי</th>
                <th>מודולים</th>
                <th>Live/Mock</th>
                <th>סטטוס</th>
                <th>עלות</th>
                <th>סביבה</th>
                <th>ליד</th>
                <th>צפייה</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.check_id}>
                  <td>{formatAdminDateTime(run.created_at)}</td>
                  <td dir="ltr">{run.website_url}</td>
                  <td>{run.result_json?.input?.businessName?.trim() || "—"}</td>
                  <td>{run.tool_id}</td>
                  <td style={{ fontSize: "0.8rem" }}>{moduleList(run.components)}</td>
                  <td>{liveLabel(run)}</td>
                  <td>{run.status}</td>
                  <td>
                    {run.cost_micros != null ? `$${(run.cost_micros / 1_000_000).toFixed(2)}` : "—"}
                  </td>
                  <td>{run.data_lane ?? "—"}</td>
                  <td>
                    {run.lead_id ? (
                      <Link href={`/admin/leads/${run.lead_id}/`}>קישור</Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    {run.tool_id === "professional_audit" ? (
                      <Link href={`/admin/professional-audit/${run.check_id}/`}>תוצאות</Link>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}