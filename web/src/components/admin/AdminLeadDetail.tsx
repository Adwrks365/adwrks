"use client";

import Link from "next/link";
import { useState } from "react";
import { ADMIN_SAVE_TOAST } from "@/lib/admin/admin-save-messages";
import { formatAdminDateTime } from "@/lib/admin/format-admin-datetime";
import {
  labelFormId,
  labelLeadSourceLabel,
  labelLeadToolId,
  labelMarketingSource,
  labelServiceSlug,
} from "@/lib/admin/lead-display-labels";
import { AGENCY_LEAD_STATUS_LABELS, AGENCY_LEAD_STATUSES, type AgencyLeadStatus } from "@/lib/admin/lead-status";
import { adminMutate } from "./admin-fetch";

type Lead = Record<string, string | null>;

export function AdminLeadDetail({
  lead,
  canEdit,
}: {
  lead: Lead;
  canEdit: boolean;
}) {
  const [status, setStatus] = useState(lead.status ?? "new");
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [msg, setMsg] = useState<{ tone: "error" | "success" | "info"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!canEdit || saving) return;
    setSaving(true);
    setMsg({ tone: "info", text: ADMIN_SAVE_TOAST.saving });
    const res = await adminMutate(`/api/admin/leads/${lead.lead_id}/`, { status, notes });
    setSaving(false);
    if (!res.ok) {
      setMsg({ tone: "error", text: res.message });
      return;
    }
    setMsg({ tone: "success", text: ADMIN_SAVE_TOAST.success });
  }

  const fields: [string, string][] = [
    ["תאריך פנייה", formatAdminDateTime(lead.created_at)],
    ["שם", lead.full_name?.trim() || "—"],
    ["טלפון", lead.phone?.trim() || "—"],
    ["אימייל", lead.email?.trim() || "—"],
    ["עסק", lead.business_name?.trim() || "—"],
    ["אתר", lead.website_url?.trim() || "—"],
    ["סוג טופס", labelFormId(lead.form_id)],
    ["כלי מקור", labelLeadToolId(lead.tool_id)],
    ["ערוץ כניסה", labelLeadSourceLabel(lead.source_label)],
    ["שירות", labelServiceSlug(lead.service_slug)],
    ["מקור שיווקי", labelMarketingSource(lead.marketing_source)],
    ["עמוד מקור", lead.page_path?.trim() || "—"],
  ];

  return (
    <div className="admin-card">
      <p>
        <Link href="/admin/leads/">← חזרה לרשימה</Link>
      </p>
      <h1 className="admin-h1">{lead.full_name?.trim() || "פרטי פנייה"}</h1>
      <p className="admin-lead">עודכן לאחרונה: {formatAdminDateTime(lead.updated_at)}</p>
      {canEdit ? (
        <p style={{ marginTop: "0.75rem" }}>
          <Link
            href={`/admin/professional-audit/?leadId=${encodeURIComponent(lead.lead_id ?? "")}&websiteUrl=${encodeURIComponent(lead.website_url ?? "")}`}
          >
            בדיקה מקצועית לפי פרטי פנייה (ללא הרצה אוטומטית)
          </Link>
        </p>
      ) : null}

      <dl className="admin-detail-grid">
        {fields.map(([label, value]) => (
          <div key={label} className="admin-detail-row">
            <dt>{label}</dt>
            <dd
              className={
                label === "טלפון" || label === "אימייל" || label === "אתר" ? "admin-ltr-field" : undefined
              }
              dir={label === "טלפון" || label === "אימייל" || label === "אתר" ? "ltr" : undefined}
            >
              {value || "—"}
            </dd>
          </div>
        ))}
      </dl>

      <div style={{ marginTop: "1.25rem" }}>
        <label className="admin-kpi-label" htmlFor="lead-status">
          סטטוס
        </label>
        {canEdit ? (
          <select
            id="lead-status"
            className="admin-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            disabled={saving}
          >
            {AGENCY_LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {AGENCY_LEAD_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        ) : (
          <p>{AGENCY_LEAD_STATUS_LABELS[status as AgencyLeadStatus] ?? status}</p>
        )}
      </div>

      <div style={{ marginTop: "1rem" }}>
        <label className="admin-kpi-label" htmlFor="lead-notes">
          הערות פנימיות
        </label>
        <textarea
          id="lead-notes"
          className="admin-input"
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          disabled={!canEdit || saving}
        />
      </div>

      {canEdit ? (
        <button
          type="button"
          className="admin-btn admin-btn--primary"
          style={{ marginTop: "1rem" }}
          onClick={() => void save()}
          disabled={saving}
        >
          {saving ? "שומר..." : "שמירה"}
        </button>
      ) : null}
      {msg ? (
        <p
          className={`admin-toast-panel admin-toast-panel--${msg.tone}`}
          style={{ marginTop: "0.75rem" }}
          role="status"
        >
          {msg.text}
        </p>
      ) : null}
    </div>
  );
}