"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AGENCY_LEAD_STATUS_LABELS, AGENCY_LEAD_STATUSES, type AgencyLeadStatus } from "@/lib/admin/lead-status";
import { PUBLIC_TOOLS } from "@/lib/tools/catalog";
import { adminMutate } from "./admin-fetch";

type LeadRow = {
  lead_id: string;
  full_name: string;
  business_name: string | null;
  phone: string;
  email: string | null;
  website_url: string | null;
  source_label: string;
  form_id: string | null;
  tool_id: string | null;
  page_path: string | null;
  marketing_source: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

export function AdminLeadsWorkspace({ canEdit, storeEnabled }: { canEdit: boolean; storeEnabled: boolean }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [toolId, setToolId] = useState("");
  const [marketingSource, setMarketingSource] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState<"created_at_desc" | "created_at_asc" | "updated_at_desc">("created_at_desc");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<LeadRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const pageSize = 25;
  const liveTools = PUBLIC_TOOLS.filter((t) => t.status === "live");

  const load = useCallback(async () => {
    if (!storeEnabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (toolId) params.set("toolId", toolId);
    if (marketingSource) params.set("marketingSource", marketingSource);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (sort) params.set("sort", sort);
    const res = await fetch(`/api/admin/leads/?${params}`);
    const json = await res.json();
    if (json.ok) {
      setRows(json.leads ?? []);
      setTotal(json.total ?? 0);
    }
    setLoading(false);
  }, [page, q, status, toolId, marketingSource, from, to, sort, storeEnabled]);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateStatus(leadId: string, next: string) {
    if (!canEdit) return;
    const res = await adminMutate("/api/admin/leads/", { leadId, status: next });
    if (!res.ok) {
      setToast("לא ניתן לעדכן סטטוס");
      return;
    }
    setToast("הסטטוס עודכן");
    void load();
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="admin-card">
      <h1 className="admin-h1">ניהול פניות</h1>
      <p className="admin-lead">ריכוז פניות משליחת טפסים מפורשת בלבד — ללא שמירה אוטומטית מסריקות.</p>

      {!storeEnabled ? (
        <div className="admin-empty">
          `agency_leads` לא מחובר. הפעילו SQL מאושר ו-`AGENCY_LEADS_STORE=supabase` בסביבת Preview לבדיקה.
        </div>
      ) : (
        <>
          <div className="admin-filters">
            <input
              className="admin-input"
              placeholder="חיפוש שם / טלפון / אימייל"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (setPage(1), void load())}
            />
            <select className="admin-select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="">כל הסטטוסים</option>
              {AGENCY_LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {AGENCY_LEAD_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <select className="admin-select" value={toolId} onChange={(e) => { setToolId(e.target.value); setPage(1); }}>
              <option value="">כל הכלים</option>
              {liveTools.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.labels.he.title}
                </option>
              ))}
            </select>
            <input
              className="admin-input"
              placeholder="מקור שיווקי (מדויק)"
              value={marketingSource}
              onChange={(e) => setMarketingSource(e.target.value)}
            />
            <input className="admin-input" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} aria-label="מתאריך" />
            <input className="admin-input" type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} aria-label="עד תאריך" />
            <select className="admin-select" value={sort} onChange={(e) => { setSort(e.target.value as typeof sort); setPage(1); }}>
              <option value="created_at_desc">תאריך יצירה (חדש לישן)</option>
              <option value="created_at_asc">תאריך יצירה (ישן לחדש)</option>
              <option value="updated_at_desc">עדכון אחרון</option>
            </select>
            <button type="button" className="admin-btn" onClick={() => { setPage(1); void load(); }}>
              סינון
            </button>
          </div>

          {toast ? <div className="admin-toast">{toast}</div> : null}

          {loading ? (
            <div className="admin-empty">טוען פניות…</div>
          ) : rows.length === 0 ? (
            <div className="admin-empty">לא נמצאו פניות בטווח הסינון.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>תאריך</th>
                    <th>שם</th>
                    <th>טלפון</th>
                    <th>כלי / טופס</th>
                    <th>שיווק</th>
                    <th>סטטוס</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((lead) => (
                    <tr key={lead.lead_id}>
                      <td>{lead.created_at.slice(0, 16).replace("T", " ")}</td>
                      <td>{lead.full_name}</td>
                      <td dir="ltr">{lead.phone}</td>
                      <td>
                        <span className="admin-pill">{lead.tool_id ?? lead.form_id ?? lead.source_label}</span>
                        {lead.page_path ? <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{lead.page_path}</div> : null}
                      </td>
                      <td>{lead.marketing_source ?? "לא ידוע"}</td>
                      <td>
                        {canEdit ? (
                          <select
                            className="admin-select"
                            value={lead.status}
                            onChange={(e) => updateStatus(lead.lead_id, e.target.value)}
                          >
                            {AGENCY_LEAD_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {AGENCY_LEAD_STATUS_LABELS[s]}
                              </option>
                            ))}
                          </select>
                        ) : (
                          AGENCY_LEAD_STATUS_LABELS[lead.status as AgencyLeadStatus] ?? lead.status
                        )}
                      </td>
                      <td>
                        <Link href={`/admin/leads/${lead.lead_id}/`}>פרטים</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="admin-pagination">
            <span>
              עמוד {page} מתוך {totalPages} · {total} סה״כ
            </span>
            <span>
              <button type="button" className="admin-btn admin-btn--ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                הקודם
              </button>{" "}
              <button
                type="button"
                className="admin-btn admin-btn--ghost"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                הבא
              </button>
            </span>
          </div>
        </>
      )}
    </div>
  );
}