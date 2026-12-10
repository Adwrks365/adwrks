"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { formatAdminDateTime } from "@/lib/admin/format-admin-datetime";
import {
  labelFormId,
  labelLeadSourceLabel,
  labelLeadToolId,
  labelMarketingSource,
  labelServiceSlug,
} from "@/lib/admin/lead-display-labels";
import { AGENCY_LEAD_STATUS_LABELS, AGENCY_LEAD_STATUSES, type AgencyLeadStatus } from "@/lib/admin/lead-status";
import { adminLeadStatusPillClass } from "@/lib/admin/lead-status-ui";
import { adminGet, adminMutate } from "./admin-fetch";
import type { LeadRecord } from "./AdminWorkspaceProvider";

type Props = {
  leadId: string | null;
  canEdit: boolean;
  onClose: () => void;
  onSaved: (lead: LeadRecord) => void;
  onError: (message: string) => void;
};

function digitsOnly(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function AdminLeadModal({ leadId, canEdit, onClose, onSaved, onError }: Props) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [lead, setLead] = useState<LeadRecord | null>(null);
  const [status, setStatus] = useState("new");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const load = useCallback(async () => {
    if (!leadId) return;
    setLoading(true);
    const res = await adminGet<{ lead: LeadRecord }>(`/api/admin/leads/${leadId}/`);
    if (!res.ok) {
      onError("לא ניתן לטעון את פרטי הפנייה.");
      onClose();
      setLoading(false);
      return;
    }
    const row = res.data.lead;
    setLead(row);
    setStatus(row.status ?? "new");
    setNotes(row.notes ?? "");
    setDirty(false);
    setLoading(false);
  }, [leadId, onClose, onError]);

  useEffect(() => {
    if (leadId) void load();
    else setLead(null);
  }, [leadId, load]);

  useEffect(() => {
    if (!leadId) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") requestClose();
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [leadId, dirty]);

  useEffect(() => {
    if (leadId && dialogRef.current) {
      const focusable = dialogRef.current.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      focusable?.focus();
    }
  }, [leadId, loading]);

  function requestClose() {
    if (dirty && !window.confirm("יש שינויים שלא נשמרו. לסגור בכל זאת?")) return;
    onClose();
  }

  async function save() {
    if (!leadId || !canEdit || saving) return;
    setSaving(true);
    const res = await adminMutate(`/api/admin/leads/${leadId}/`, { status, notes });
    setSaving(false);
    if (!res.ok) {
      onError(res.message);
      return;
    }
    const refreshed = await adminGet<{ lead: LeadRecord }>(`/api/admin/leads/${leadId}/`);
    if (refreshed.ok) {
      setLead(refreshed.data.lead);
      setStatus(refreshed.data.lead.status ?? status);
      setNotes(refreshed.data.lead.notes ?? notes);
      onSaved(refreshed.data.lead);
    } else {
      onSaved({ ...lead, status, notes, updated_at: new Date().toISOString() } as LeadRecord);
    }
    setDirty(false);
  }

  if (!leadId) return null;

  const phone = lead?.phone?.trim() ?? "";
  const email = lead?.email?.trim() ?? "";
  const wa = digitsOnly(phone).replace(/^0/, "972");

  return (
    <div className="admin-modal-root" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && requestClose()}>
      <div
        ref={dialogRef}
        className="admin-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        dir="rtl"
      >
        <header className="admin-modal__header">
          <div>
            <h2 id={titleId} className="admin-modal__title">
              {lead?.full_name?.trim() || "פרטי פנייה"}
            </h2>
            <p className="admin-modal__meta">נוצרה: {formatAdminDateTime(lead?.created_at)}</p>
          </div>
          <button type="button" className="admin-modal__close" onClick={requestClose} aria-label="סגור">
            ×
          </button>
        </header>

        {loading ? (
          <p className="admin-lead">טוען...</p>
        ) : (
          <>
            <div className="admin-modal__body">
              <section className="admin-modal__section">
                <h3 className="admin-modal__section-title">פרטי התקשרות</h3>
                <dl className="admin-modal__grid">
                  <div>
                    <dt>טלפון</dt>
                    <dd dir="ltr" className="admin-ltr-field">
                      {phone || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt>אימייל</dt>
                    <dd dir="ltr" className="admin-ltr-field">
                      {email || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt>עסק</dt>
                    <dd>{lead?.business_name?.trim() || "—"}</dd>
                  </div>
                  <div>
                    <dt>אתר</dt>
                    <dd dir="ltr" className="admin-ltr-field">
                      {lead?.website_url?.trim() || "—"}
                    </dd>
                  </div>
                </dl>
                <div className="admin-modal__quick">
                  {phone ? (
                    <a className="admin-btn admin-btn--ghost" href={`tel:${phone}`}>
                      חיוג
                    </a>
                  ) : null}
                  {wa ? (
                    <a className="admin-btn admin-btn--ghost" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
                      WhatsApp
                    </a>
                  ) : null}
                  {email ? (
                    <a className="admin-btn admin-btn--ghost" href={`mailto:${email}`}>
                      אימייל
                    </a>
                  ) : null}
                  {phone || email ? (
                    <button
                      type="button"
                      className="admin-btn admin-btn--ghost"
                      onClick={() => {
                        void navigator.clipboard.writeText([phone, email].filter(Boolean).join(" · "));
                      }}
                    >
                      העתק פרטים
                    </button>
                  ) : null}
                </div>
              </section>

              <section className="admin-modal__section">
                <h3 className="admin-modal__section-title">מקור הפנייה</h3>
                <dl className="admin-modal__grid">
                  <div>
                    <dt>שירות מבוקש</dt>
                    <dd>{labelServiceSlug(lead?.service_slug)}</dd>
                  </div>
                  <div>
                    <dt>מקור שיווקי</dt>
                    <dd>{labelMarketingSource(lead?.marketing_source)}</dd>
                  </div>
                  <div>
                    <dt>כלי מקור</dt>
                    <dd>{labelLeadToolId(lead?.tool_id)}</dd>
                  </div>
                  <div>
                    <dt>סוג טופס</dt>
                    <dd>{labelFormId(lead?.form_id)}</dd>
                  </div>
                  <div>
                    <dt>ערוץ כניסה</dt>
                    <dd>{labelLeadSourceLabel(lead?.source_label)}</dd>
                  </div>
                  <div>
                    <dt>עמוד מקור</dt>
                    <dd>{lead?.page_path?.trim() || "—"}</dd>
                  </div>
                </dl>
              </section>

              <section className="admin-modal__section">
                <h3 className="admin-modal__section-title">טיפול בפנייה</h3>
                <div className="admin-field">
                  <label className="admin-label" htmlFor="modal-status">
                    סטטוס
                  </label>
                  {canEdit ? (
                    <select
                      id="modal-status"
                      className="admin-select"
                      value={status}
                      onChange={(e) => {
                        setStatus(e.target.value);
                        setDirty(true);
                      }}
                      disabled={saving}
                    >
                      {AGENCY_LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {AGENCY_LEAD_STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className={`admin-pill ${adminLeadStatusPillClass(status)}`}>
                      {AGENCY_LEAD_STATUS_LABELS[status as AgencyLeadStatus] ?? status}
                    </span>
                  )}
                </div>
                <div className="admin-field">
                  <label className="admin-label" htmlFor="modal-notes">
                    הערות פנימיות
                  </label>
                  <textarea
                    id="modal-notes"
                    className="admin-input"
                    rows={4}
                    value={notes}
                    onChange={(e) => {
                      setNotes(e.target.value);
                      setDirty(true);
                    }}
                    disabled={!canEdit || saving}
                  />
                </div>
                <p className="admin-modal__meta">עודכן לאחרונה: {formatAdminDateTime(lead?.updated_at)}</p>
              </section>
            </div>

            <footer className="admin-modal__footer">
              <button type="button" className="admin-btn admin-btn--ghost" onClick={requestClose} disabled={saving}>
                ביטול
              </button>
              {canEdit ? (
                <button type="button" className="admin-btn admin-btn--primary" onClick={() => void save()} disabled={saving}>
                  {saving ? "שומר..." : "שמירת שינויים"}
                </button>
              ) : null}
            </footer>
          </>
        )}
      </div>
    </div>
  );
}