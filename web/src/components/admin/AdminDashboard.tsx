"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AGENCY_LEAD_STATUS_LABELS, AGENCY_LEAD_STATUSES, type AgencyLeadStatus } from "@/lib/admin/lead-status";
import { adminLeadStatusPillClass } from "@/lib/admin/lead-status-ui";
import { AdminBarChart } from "./AdminBarChart";
import { AdminEmptyState } from "./AdminEmptyState";
import { AdminPageHeader } from "./AdminPageHeader";

type DashboardPayload = {
  total: number;
  kpis: { total: number; new: number; inProgress: number; won: number };
  byStatus: Record<string, number>;
  bySource: Record<string, number>;
  trend: { date: string; value: number }[];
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
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!storeEnabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const qs = params.toString();
    try {
      const res = await fetch(`/api/admin/dashboard${qs ? `?${qs}` : ""}`);
      const json = await res.json();
      if (!json.ok) setError(true);
      else
        setData({
          total: json.total ?? 0,
          kpis: json.kpis,
          byStatus: json.byStatus ?? {},
          bySource: json.bySource ?? {},
          trend: json.trend ?? [],
          recent: json.recent ?? [],
        });
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [from, to, storeEnabled]);

  useEffect(() => {
    void load();
  }, [load]);

  const kpis = data?.kpis ?? { total: 0, new: 0, inProgress: 0, won: 0 };
  const statusItems = AGENCY_LEAD_STATUSES.map((s) => ({
    label: AGENCY_LEAD_STATUS_LABELS[s],
    value: data?.byStatus[s] ?? 0,
  }));
  const sourceItems = Object.entries(data?.bySource ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label, value]) => ({ label, value }));

  return (
    <div className="admin-page">
      <AdminPageHeader
        title="סקירה כללית"
        subtitle="מבט מהיר על פניות, סטטוסים ומקורות לפי טווח התאריכים שנבחר."
      />

      {!storeEnabled ? (
        <div className="admin-panel">
          <AdminEmptyState
            icon="settings"
            title="שמירת לידים לא פעילה"
            description="בסביבה זו לא מוצגים נתוני פניות מהמסד. לאחר הפעלת שמירת לידים ב-Preview יוצגו כאן סיכומים."
          />
        </div>
      ) : (
        <>
          <div className="admin-panel admin-panel--toolbar">
            <div className="admin-filter-row admin-filter-row--dates">
              <div className="admin-field admin-field--inline">
                <label className="admin-label" htmlFor="dash-from">
                  מתאריך
                </label>
                <input
                  id="dash-from"
                  className="admin-input"
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
              </div>
              <div className="admin-field admin-field--inline">
                <label className="admin-label" htmlFor="dash-to">
                  עד תאריך
                </label>
                <input
                  id="dash-to"
                  className="admin-input"
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
              </div>
              <button type="button" className="admin-btn admin-btn--primary" onClick={() => void load()}>
                עדכון
              </button>
              <button
                type="button"
                className="admin-btn admin-btn--ghost"
                onClick={() => {
                  setFrom("");
                  setTo("");
                }}
              >
                איפוס
              </button>
            </div>
          </div>

          {error ? (
            <div className="admin-panel">
              <AdminEmptyState
                icon="alert"
                title="לא ניתן לטעון נתונים"
                description="ודאו שהמשתמש מורשה ושמירת הלידים פעילה."
              />
            </div>
          ) : (
            <>
              <div className="admin-kpi-grid" aria-busy={loading}>
                <div className="admin-kpi">
                  <div className="admin-kpi-label">סך הפניות</div>
                  <div className="admin-kpi-value">{loading ? "—" : kpis.total}</div>
                </div>
                <div className="admin-kpi">
                  <div className="admin-kpi-label">חדשות</div>
                  <div className="admin-kpi-value">{loading ? "—" : kpis.new}</div>
                </div>
                <div className="admin-kpi">
                  <div className="admin-kpi-label">בטיפול</div>
                  <div className="admin-kpi-value">{loading ? "—" : kpis.inProgress}</div>
                </div>
                <div className="admin-kpi">
                  <div className="admin-kpi-label">נסגרו בהצלחה</div>
                  <div className="admin-kpi-value">{loading ? "—" : kpis.won}</div>
                </div>
              </div>

              <div className="admin-dashboard-grid">
                <AdminTrendChart loading={loading} trend={data?.trend ?? []} />
                <AdminBarChart
                  title="התפלגות סטטוסים"
                  items={statusItems}
                  emptyLabel="אין פניות בטווח שנבחר."
                />
                <AdminBarChart
                  title="מקורות פנייה"
                  items={sourceItems}
                  emptyLabel="אין נתוני מקור בטווח שנבחר."
                />
              </div>

              <section className="admin-panel admin-panel--nested" aria-labelledby="admin-recent-leads">
                <div className="admin-panel-head">
                  <h2 id="admin-recent-leads" className="admin-h2">
                    פניות אחרונות
                  </h2>
                  <Link href="/admin/leads/" className="admin-link">
                    ניהול כל הפניות
                  </Link>
                </div>
                {loading ? (
                  <p className="admin-lead">טוען...</p>
                ) : (data?.recent.length ?? 0) === 0 ? (
                  <p className="admin-chart-empty">אין פניות להצגה בטווח שנבחר.</p>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table admin-table--compact">
                      <thead>
                        <tr>
                          <th>שם</th>
                          <th>סטטוס</th>
                          <th>מקור</th>
                          <th>תאריך</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data?.recent.map((row) => (
                          <tr key={row.lead_id}>
                            <td>
                              <Link className="admin-table-link" href={`/admin/leads/${row.lead_id}/`}>
                                {row.full_name}
                              </Link>
                            </td>
                            <td>
                              <span className={`admin-pill ${adminLeadStatusPillClass(row.status)}`}>
                                {AGENCY_LEAD_STATUS_LABELS[row.status as AgencyLeadStatus] ?? row.status}
                              </span>
                            </td>
                            <td>{row.tool_id ?? row.source_label}</td>
                            <td className="admin-table-meta">
                              {row.created_at.slice(0, 16).replace("T", " ")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}

function AdminTrendChart({ loading, trend }: { loading: boolean; trend: { date: string; value: number }[] }) {
  const max = Math.max(1, ...trend.map((t) => t.value));
  return (
    <section className="admin-chart admin-chart--trend">
      <h3 className="admin-h3">מגמת פניות</h3>
      {loading ? (
        <p className="admin-chart-empty">טוען...</p>
      ) : trend.length === 0 ? (
        <p className="admin-chart-empty">אין פניות בטווח שנבחר.</p>
      ) : (
        <ul className="admin-trend-chart">
          {trend.map((point) => (
            <li key={point.date} className="admin-trend-chart__col">
              <span
                className="admin-trend-chart__bar"
                style={{ height: `${Math.round((point.value / max) * 100)}%` }}
                title={`${point.date}: ${point.value}`}
              />
              <span className="admin-trend-chart__label">{point.date.slice(5)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}