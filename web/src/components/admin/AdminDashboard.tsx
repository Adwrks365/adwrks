"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AGENCY_LEAD_STATUS_LABELS, type AgencyLeadStatus } from "@/lib/admin/lead-status";
import { AdminEmptyState } from "./AdminEmptyState";
import { AdminPageHeader } from "./AdminPageHeader";

type DashboardPayload = {
  total: number;
  kpis: { total: number; new: number; inProgress: number; won: number };
  byStatus: Record<string, number>;
  bySource: Record<string, number>;
  recent: {
    lead_id: string;
    full_name: string;
    status: string;
    created_at: string;
    tool_id?: string | null;
    source_label?: string;
  }[];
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
    <div className="admin-page">
      <AdminPageHeader
        title="סקירה כללית"
        subtitle="מבט מהיר על פניות, סטטוסים ומקורות — מסונן לפי סביבת העבודה הנוכחית."
      />

      <div className="admin-panel">
        {!storeEnabled ? (
          <AdminEmptyState
            icon="settings"
            title="שמירת לידים עדיין לא פעילה"
            description="הגדירו AGENCY_LEADS_STORE=supabase בסביבת Preview (לאחר SQL מאושר) כדי לראות כאן KPI ופניות אמיתיות."
          />
        ) : loading ? (
          <div className="admin-kpi-grid" aria-busy="true" aria-label="טוען נתונים">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="admin-kpi admin-kpi--skeleton admin-skeleton" />
            ))}
          </div>
        ) : error || !data ? (
          <AdminEmptyState
            icon="alert"
            title="לא ניתן לטעון את לוח הבקרה"
            description="ודאו שה-SQL הוחל, למשתמש יש פרופיל פעיל ב-env_lane הנכון, וההרשאות מעודכנות."
          />
        ) : data.total === 0 ? (
          <AdminEmptyState
            icon="inbox"
            title="אין פניות שמורות עדיין"
            description="כאשר טפסי יצירת קשר יישמרו בסביבת Preview — יופיעו כאן כרטיסי KPI, סיכומים וטבלת פניות אחרונות."
            action={
              <Link href="/admin/leads/" className="admin-btn admin-btn--primary">
                לניהול פניות
              </Link>
            }
          />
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

            <section className="admin-panel admin-panel--nested" aria-labelledby="admin-recent-leads">
              <h2 id="admin-recent-leads" className="admin-h2">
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
                          <Link className="admin-table-link" href={`/admin/leads/${row.lead_id}/`}>
                            {row.full_name}
                          </Link>
                        </td>
                        <td>
                          <span className="admin-pill">
                            {AGENCY_LEAD_STATUS_LABELS[row.status as AgencyLeadStatus] ?? row.status}
                          </span>
                        </td>
                        <td>{row.tool_id ?? row.source_label}</td>
                        <td className="admin-table-meta">{row.created_at.slice(0, 16).replace("T", " ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="admin-panel-footer">
                <Link href="/admin/leads/" className="admin-btn admin-btn--ghost">
                  מעבר לניהול פניות
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}