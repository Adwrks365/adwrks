"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Run = {
  check_id: string;
  tool_id: string;
  website_url: string;
  status: string;
  created_at: string;
  lead_id: string | null;
};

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
        רשומות `agency_check_runs` בלבד — לא מציג cache ציבורי ולא מפעיל סריקות חדשות. Phase B2 יוסיף בדיקה מקצועית
        בתשלום.
      </p>

      {!storeEnabled ? (
        <div className="admin-empty">הטבלה תוצג לאחר החלת SQL והפעלת שמירת לידים ב-Preview.</div>
      ) : loading ? (
        <div className="admin-empty">טוען…</div>
      ) : runs.length === 0 ? (
        <div className="admin-empty">אין עדיין רשומות בדיקה מקצועית / ארכיון.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>תאריך</th>
                <th>דומיין</th>
                <th>כלי</th>
                <th>סטטוס</th>
                <th>ליד</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.check_id}>
                  <td>{run.created_at.slice(0, 16).replace("T", " ")}</td>
                  <td dir="ltr">{run.website_url}</td>
                  <td>{run.tool_id}</td>
                  <td>{run.status}</td>
                  <td>
                    {run.lead_id ? (
                      <Link href={`/admin/leads/${run.lead_id}/`}>קישור</Link>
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