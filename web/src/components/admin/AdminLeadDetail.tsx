"use client";

import Link from "next/link";
import { useState } from "react";
import { formatAdminDateTime } from "@/lib/admin/format-admin-datetime";
import {
  labelFormId,
  labelLeadSourceLabel,
  labelLeadToolId,
  labelMarketingSource,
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
  const [msg, setMsg] = useState<string | null>(null);

  async function save() {
    const res = await adminMutate(`/api/admin/leads/${lead.lead_id}/`, { status, notes });
    if (!res.ok) {
      setMsg("שמירה נכשלה");
      return;
    }
    setMsg("נשמר בהצלחה");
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
    ["ערוץ כניסה (source)", labelLeadSourceLabel(lead.source_label)],
    ["שירות", lead.service_slug?.trim() || "—"],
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

      <dl className="admin-detail-grid">
        {fields.map(([label, value]) => (
          <div key={label} className="admin-detail-row">
            <dt>{label}</dt>
            <dd>{value || "—"}</dd>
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
          disabled={!canEdit}
        />
      </div>

      {canEdit ? (
        <button type="button" className="admin-btn admin-btn--primary" style={{ marginTop: "1rem" }} onClick={() => void save()}>
          שמירה
        </button>
      ) : null}
      {msg ? <p className="admin-toast">{msg}</p> : null}
    </div>
  );
}