"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AGENCY_LEAD_STATUS_LABELS, type AgencyLeadStatus } from "@/lib/admin/lead-status";

type DashboardPayload = {
  total: number;
  kpis: { total: number; new: number; inProgress: number; won: number };
  byStatus: Record<string, number>;
  bySource: Record<string, number>;
  recent: { lead_id: string; full_name: string; status: string; created_at: string; tool_id?: string | null; source_label?: string }[];
};

export function AdminDashboard({ storeEnabled }: { storeEnabled: boolean }) {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!storeEnabled) {
      setLoading(false);
      return;
    }
    fetch("/api/admin/dashboard/")
      .then((r) => r.json())
      .then((json) => {
        if (!json.ok) setError(true);
        else
          setData({
            total: json.total ?? 0,
            kpis: json.kpis,
            byStatus: json.byStatus ?? {},
            bySource: json.bySource ?? {},
            recent: json.recent ?? [],
          });
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [storeEnabled]);

  return (
    <div className="admin-card">
      <h1 className="admin-h1">סקירה כללית</h1>
      <p className="admin-lead">Phase B1 — ניהול פניות ותשתית בדיקות. אין בדיקה מקצועית בתשלום בשלב זה.</p>

      {!storeEnabled ? (
        <div className="admin-empty">
          שמירת לידים ב-Supabase כבויה. לאחר אישור SQL והגדרת `AGENCY_LEADS_STORE=supabase` ב-Preview בלבד — יוצגו נתונים
          אמיתיים.
        </div>
      ) : loading ? (
        <div className="admin-kpi-grid" aria-busy="true">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="admin-kpi admin-skeleton" style={{ minHeight: "4.5rem" }} />
          ))}
        </div>
      ) : error || !data ? (
        <div className="admin-empty">לא ניתן לטעון את לוח הבקרה. ודאו שה-SQL הוחל והמשתמש מורשה.</div>
      ) : data.total === 0 ? (
        <div className="admin-empty">
          אין פניות שמורות עדיין. לאחר שליחת טפסי יצירת קשר (מוק או Preview) — יופיעו כאן KPI וסיכומים.
        </div>
      ) : (
        <>
          <div className="admin-kpi-grid">
            <div className="admin-kpi">
              <div className="admin-kpi-label">סך הפניות</div>
              <div className="admin-kpi-value">{data.kpis.total}</div>
            </div>
            <div className="admin-kpi">
              <div className="admin-kpi-label">חדשות</div>
              <div className="admin-kpi-value">{data.kpis.new}</div>
            </div>
            <div className="admin-kpi">
              <div className="admin-kpi-label">בטיפול</div>
              <div className="admin-kpi-value">{data.kpis.inProgress}</div>
            </div>
            <div className="admin-kpi">
              <div className="admin-kpi-label">נסגרו בהצלחה</div>
              <div className="admin-kpi-value">{data.kpis.won}</div>
            </div>
          </div>

          <div className="admin-card" style={{ marginTop: "1rem", boxShadow: "none" }}>
            <h2 className="admin-h1" style={{ fontSize: "1.05rem" }}>
              פניות אחרונות
            </h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>שם</th>
                    <th>סטטוס</th>
                    <th>מקור</th>
                    <th>תאריך</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent.map((row) => (
                    <tr key={row.lead_id}>
                      <td>
                        <Link href={`/admin/leads/${row.lead_id}/`}>{row.full_name}</Link>
                      </td>
                      <td>
                        {AGENCY_LEAD_STATUS_LABELS[row.status as AgencyLeadStatus] ?? row.status}
                      </td>
                      <td>{row.tool_id ?? row.source_label}</td>
                      <td>{row.created_at.slice(0, 16).replace("T", " ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p style={{ marginTop: "1rem" }}>
            <Link href="/admin/leads/" className="admin-btn admin-btn--ghost" style={{ display: "inline-block" }}>
              מעבר לניהול פניות
            </Link>
          </p>
        </>
      )}
    </div>
  );
}