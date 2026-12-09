"use client";

import Link from "next/link";
import { useState } from "react";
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

  return (
    <div className="admin-card">
      <p>
        <Link href="/admin/leads/">← חזרה לרשימה</Link>
      </p>
      <h1 className="admin-h1">פרטי פנייה</h1>
      <p className="admin-lead">
        עודכן לאחרונה: {lead.updated_at?.slice(0, 19).replace("T", " ") ?? "—"}
      </p>

      <dl className="admin-detail-grid">
        {[
          ["תאריך", lead.created_at?.slice(0, 19).replace("T", " ")],
          ["שם", lead.full_name],
          ["טלפון", lead.phone],
          ["אימייל", lead.email],
          ["עסק", lead.business_name],
          ["אתר", lead.website_url],
          ["טופס (formId)", lead.form_id],
          ["כלי (toolId)", lead.tool_id],
          ["שירות", lead.service_slug],
          ["מקור שיווקי", lead.marketing_source],
          ["עמוד", lead.page_path],
          ["URL", lead.page_url],
        ].map(([label, value]) => (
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
          readOnly={!canEdit}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {canEdit ? (
        <button type="button" className="admin-btn" style={{ marginTop: "0.75rem" }} onClick={() => void save()}>
          שמירה
        </button>
      ) : null}
      {msg ? <div className="admin-toast">{msg}</div> : null}
    </div>
  );
}