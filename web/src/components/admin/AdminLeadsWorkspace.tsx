"use client";

import { useCallback, useEffect, useState } from "react";
import { AGENCY_LEAD_STATUS_LABELS, AGENCY_LEAD_STATUSES, type AgencyLeadStatus } from "@/lib/admin/lead-status";
import { formatAdminDateTime } from "@/lib/admin/format-admin-datetime";
import { labelLeadChannel, labelMarketingSource } from "@/lib/admin/lead-display-labels";
import { adminLeadStatusPillClass } from "@/lib/admin/lead-status-ui";
import { PUBLIC_TOOLS } from "@/lib/tools/catalog";
import { ADMIN_SAVE_TOAST } from "@/lib/admin/admin-save-messages";
import { adminMutate } from "./admin-fetch";
import { AdminEmptyState } from "./AdminEmptyState";
import { AdminPageHeader } from "./AdminPageHeader";
import { IconSearch } from "./AdminIcons";
import { useAdminWorkspace, type LeadRecord } from "./AdminWorkspaceProvider";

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
  notes?: string | null;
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
  const { openLead, pushToast, subscribeLeadSaved } = useAdminWorkspace();

  const pageSize = 25;
  const liveTools = PUBLIC_TOOLS.filter((t) => t.status === "live");
  const hasActiveFilters = Boolean(q || status || toolId || marketingSource || from || to);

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

  useEffect(() => {
    return subscribeLeadSaved((saved: LeadRecord) => {
      setRows((prev) => {
        const nextStatus = saved.status ?? "";
        if (status && nextStatus !== status) {
          return prev.filter((r) => r.lead_id !== saved.lead_id);
        }
        return prev.map((r) =>
          r.lead_id === saved.lead_id
            ? {
                ...r,
                status: saved.status ?? r.status,
                notes: saved.notes ?? r.notes,
                updated_at: saved.updated_at ?? r.updated_at,
              }
            : r,
        );
      });
    });
  }, [subscribeLeadSaved, status]);

  function resetFilters() {
    setQ("");
    setStatus("");
    setToolId("");
    setMarketingSource("");
    setFrom("");
    setTo("");
    setSort("created_at_desc");
    setPage(1);
  }

  async function updateStatus(leadId: string, next: string) {
    if (!canEdit) return;
    pushToast(ADMIN_SAVE_TOAST.saving, "info");
    const res = await adminMutate("/api/admin/leads/", { leadId, status: next });
    if (!res.ok) {
      pushToast(res.message, "error");
      void load();
      return;
    }
    pushToast(ADMIN_SAVE_TOAST.success, "success");
    setRows((prev) =>
      prev.map((r) => (r.lead_id === leadId ? { ...r, status: next, updated_at: new Date().toISOString() } : r)),
    );
    if (status && status !== next) {
      setRows((prev) => prev.filter((r) => r.lead_id !== leadId));
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="admin-page">
      <AdminPageHeader
        title="ניהול פניות"
        subtitle="ריכוז פניות מטפסי יצירת קשר באתר. ניתן לסנן לפי סטטוס, כלי, מקור ותאריכים."
      />

      <div className="admin-panel">
        {!storeEnabled ? (
          <AdminEmptyState
            icon="settings"
            title="שמירת לידים לא פעילה"
            description="כאשר שמירת הפניות תופעל בסביבת הבדיקות, תוצג כאן רשימת הלידים."
          />
        ) : (
          <>
            <LeadsFilters
              q={q}
              setQ={setQ}
              status={status}
              setStatus={setStatus}
              toolId={toolId}
              setToolId={setToolId}
              marketingSource={marketingSource}
              setMarketingSource={setMarketingSource}
              from={from}
              setFrom={setFrom}
              to={to}
              setTo={setTo}
              sort={sort}
              setSort={setSort}
              liveTools={liveTools}
              onApply={() => {
                setPage(1);
                void load();
              }}
              onReset={resetFilters}
            />

            <p className="admin-results-meta" aria-live="polite">
              {loading ? "טוען..." : `${total} תוצאות`}
            </p>

            {loading ? (
              <p className="admin-lead">טוען פניות...</p>
            ) : rows.length === 0 ? (
              <AdminEmptyState
                icon="inbox"
                title={hasActiveFilters ? "לא נמצאו תוצאות" : "אין פניות שמורות עדיין"}
                description={
                  hasActiveFilters
                    ? "נסו לשנות את תנאי הסינון או לאפס את הטופס."
                    : "פניות חדשות מטפסים באתר יופיעו כאן לאחר שליחה מוצלחת."
                }
                action={
                  hasActiveFilters ? (
                    <button type="button" className="admin-btn admin-btn--ghost" onClick={resetFilters}>
                      איפוס סינון
                    </button>
                  ) : null
                }
              />
            ) : (
              <LeadsTable rows={rows} canEdit={canEdit} updateStatus={updateStatus} onOpenLead={openLead} />
            )}

            <div className="admin-pagination">
              <span>
                עמוד {page} מתוך {totalPages}
              </span>
              <span className="admin-pagination__actions">
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  הקודם
                </button>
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
    </div>
  );
}

function LeadsFilters(props: {
  q: string;
  setQ: (v: string) => void;
  status: string;
  setStatus: (v: string) => void;
  toolId: string;
  setToolId: (v: string) => void;
  marketingSource: string;
  setMarketingSource: (v: string) => void;
  from: string;
  setFrom: (v: string) => void;
  to: string;
  setTo: (v: string) => void;
  sort: string;
  setSort: (v: "created_at_desc" | "created_at_asc" | "updated_at_desc") => void;
  liveTools: (typeof PUBLIC_TOOLS)[number][];
  onApply: () => void;
  onReset: () => void;
}) {
  const p = props;
  return (
    <div className="admin-filters admin-filters--labeled">
      <div className="admin-field">
        <label className="admin-label" htmlFor="leads-q">
          חיפוש
        </label>
        <div className="admin-input-wrap">
          <IconSearch className="admin-input-wrap__icon" />
          <input
            id="leads-q"
            className="admin-input admin-input--with-icon-start"
            placeholder="שם, טלפון או אימייל"
            value={p.q}
            onChange={(e) => p.setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && p.onApply()}
          />
        </div>
      </div>
      <div className="admin-field">
        <label className="admin-label" htmlFor="leads-status">
          סטטוס
        </label>
        <select
          id="leads-status"
          className="admin-select"
          value={p.status}
          onChange={(e) => p.setStatus(e.target.value)}
        >
          <option value="">כל הסטטוסים</option>
          {AGENCY_LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {AGENCY_LEAD_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>
      <div className="admin-field">
        <label className="admin-label" htmlFor="leads-tool">
          כלי / מקור
        </label>
        <select
          id="leads-tool"
          className="admin-select"
          value={p.toolId}
          onChange={(e) => p.setToolId(e.target.value)}
        >
          <option value="">כל הכלים</option>
          {p.liveTools.map((t) => (
            <option key={t.id} value={t.id}>
              {t.labels.he.title}
            </option>
          ))}
          <option value="organic-seo">קידום אורגני (SEO)</option>
          <option value="google-ads">Google Ads</option>
          <option value="meta-ads">Meta Ads</option>
          <option value="referral">הפניה</option>
          <option value="tool-public">כלי ציבורי</option>
        </select>
      </div>
      <div className="admin-field">
        <label className="admin-label" htmlFor="leads-marketing">
          מקור שיווקי
        </label>
        <input
          id="leads-marketing"
          className="admin-input"
          placeholder="לדוגמה: google"
          value={p.marketingSource}
          onChange={(e) => p.setMarketingSource(e.target.value)}
        />
      </div>
      <div className="admin-field">
        <label className="admin-label" htmlFor="leads-from">
          מתאריך
        </label>
        <input
          id="leads-from"
          className="admin-input"
          type="date"
          value={p.from}
          onChange={(e) => p.setFrom(e.target.value)}
        />
      </div>
      <div className="admin-field">
        <label className="admin-label" htmlFor="leads-to">
          עד תאריך
        </label>
        <input
          id="leads-to"
          className="admin-input"
          type="date"
          value={p.to}
          onChange={(e) => p.setTo(e.target.value)}
        />
      </div>
      <div className="admin-field">
        <label className="admin-label" htmlFor="leads-sort">
          מיון
        </label>
        <select
          id="leads-sort"
          className="admin-select"
          value={p.sort}
          onChange={(e) =>
            p.setSort(e.target.value as "created_at_desc" | "created_at_asc" | "updated_at_desc")
          }
        >
          <option value="created_at_desc">תאריך יצירה (חדש לישן)</option>
          <option value="created_at_asc">תאריך יצירה (ישן לחדש)</option>
          <option value="updated_at_desc">עדכון אחרון</option>
        </select>
      </div>
      <div className="admin-filters__actions">
        <button type="button" className="admin-btn admin-btn--primary" onClick={p.onApply}>
          סינון
        </button>
        <button type="button" className="admin-btn admin-btn--ghost" onClick={p.onReset}>
          איפוס
        </button>
      </div>
    </div>
  );
}

function LeadsTable(props: {
  rows: LeadRow[];
  canEdit: boolean;
  updateStatus: (id: string, status: string) => void;
  onOpenLead: (id: string, el?: HTMLElement | null) => void;
}) {
  const { rows, canEdit, updateStatus, onOpenLead } = props;
  return (
    <div className="admin-table-wrap">
      <table className="admin-table admin-table--interactive">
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
            <tr
              key={lead.lead_id}
              className="admin-table-row--clickable"
              tabIndex={0}
              onClick={(e) => onOpenLead(lead.lead_id, e.currentTarget)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenLead(lead.lead_id, e.currentTarget);
                }
              }}
            >
              <td className="admin-table-meta">{formatAdminDateTime(lead.created_at)}</td>
              <td className="admin-table-name">
                <button
                  type="button"
                  className="admin-table-link-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLead(lead.lead_id, e.currentTarget);
                  }}
                >
                  {lead.full_name?.trim() || "—"}
                </button>
              </td>
              <td dir="ltr" className="admin-table-meta admin-ltr-field">
                {lead.phone}
              </td>
              <td>
                <span className="admin-pill admin-pill--soft">{labelLeadChannel(lead)}</span>
                {lead.page_path ? <div className="admin-table-sub">{lead.page_path}</div> : null}
              </td>
              <td>{labelMarketingSource(lead.marketing_source)}</td>
              <td onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                {canEdit ? (
                  <select
                    className="admin-select admin-select--compact"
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
                  <span className={`admin-pill ${adminLeadStatusPillClass(lead.status)}`}>
                    {AGENCY_LEAD_STATUS_LABELS[lead.status as AgencyLeadStatus] ?? lead.status}
                  </span>
                )}
              </td>
              <td onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost admin-btn--table"
                  onClick={(e) => onOpenLead(lead.lead_id, e.currentTarget)}
                >
                  פרטים
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}