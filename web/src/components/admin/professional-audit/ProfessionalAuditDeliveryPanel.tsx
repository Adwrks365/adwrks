"use client";

import { useEffect, useState } from "react";
import {
  isShareActionsDisabled,
  parseShareStoreModeFromApi,
  shareCapabilityLabelHe,
  shareCreateErrorMessageHe,
  type ShareStoreModeState,
} from "@/lib/professional-audit/share-capability-ui";

type Props = {
  checkId: string;
  websiteUrl: string;
  businessName?: string;
  leadEmail?: string;
  status: string;
};

export function ProfessionalAuditDeliveryPanel({
  checkId,
  websiteUrl,
  businessName,
  leadEmail,
  status,
}: Props) {
  const [shareMode, setShareMode] = useState<ShareStoreModeState>("loading");
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [emailTo, setEmailTo] = useState(leadEmail ?? "");
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const canDeliver = status === "completed" || status === "partial";

  useEffect(() => {
    if (!canDeliver) return;
    void (async () => {
      const res = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/share/`, {
        credentials: "same-origin",
      });
      const json = (await res.json()) as { ok?: boolean; mode?: string };
      if (res.ok && json.ok) setShareMode(parseShareStoreModeFromApi(json.mode));
      else setShareMode("unknown");
    })();
  }, [canDeliver, checkId]);

  const createShare = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/share/`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "x-adwrks-admin-action": "1" },
        body: JSON.stringify({ ttlDays: 14 }),
      });
      const json = (await res.json()) as { ok?: boolean; shareUrl?: string; code?: string; message?: string };
      if (!res.ok || !json.ok) {
        setMessage(shareCreateErrorMessageHe(json.code, json.message));
        return;
      }
      setShareUrl(json.shareUrl ?? null);
      setMessage("קישור השיתוף נוצר — העתיקו אותו עכשיו (מוצג פעם אחת בלבד בממשק).");
    } finally {
      setBusy(false);
    }
  };

  const previewEmail = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/email/`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "x-adwrks-admin-action": "1" },
        body: JSON.stringify({
          to: emailTo,
          shareUrl: shareUrl ?? "",
          previewOnly: true,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; html?: string };
      if (!res.ok || !json.ok) {
        setMessage("תצוגה מקדימה נכשלה.");
        return;
      }
      setPreviewHtml(json.html ?? null);
    } finally {
      setBusy(false);
    }
  };

  const sendEmail = async () => {
    if (!window.confirm("לשלוח את המייל ללקוח? (ב-QA נשמר mock בלבד)")) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/email/`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "x-adwrks-admin-action": "1" },
        body: JSON.stringify({
          to: emailTo,
          shareUrl: shareUrl ?? "",
          confirmSend: true,
          idempotencyKey: `${checkId}-${emailTo}`,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; messageHe?: string; code?: string };
      if (!res.ok || !json.ok) {
        setMessage(json.code === "share_url_required" ? "צרו קישור שיתוף לפני שליחה." : "שליחה נכשלה.");
        return;
      }
      setMessage(json.messageHe ?? "נשלח.");
    } finally {
      setBusy(false);
    }
  };

  if (!canDeliver) return null;

  return (
    <section className="admin-card admin-card--padded">
      <h2 className="admin-card-title">מסירת דוח ללקוח</h2>
      <p className="admin-muted">
        פתיחת דוח, PDF או שיתוף אינם מריצים סריקה מחדש ואינם צורכים תקציב ספקים.
      </p>
      <p className="admin-muted">מצב שיתוף: {shareCapabilityLabelHe(shareMode)}</p>
      <div className="admin-actions-row">
        <a className="admin-btn admin-btn--secondary" href={`/admin/professional-audit/${checkId}/report/`}>
          תצוגת דוח ללקוח
        </a>
        <button
          type="button"
          className="admin-btn admin-btn--ghost"
          disabled={isShareActionsDisabled(shareMode, busy)}
          onClick={() => void createShare()}
        >
          יצירת קישור שיתוף מאובטח
        </button>
      </div>
      {shareUrl ? (
        <p className="admin-callout admin-callout--ok">
          קישור ללקוח: <span dir="ltr">{shareUrl}</span>
        </p>
      ) : null}
      <div className="admin-form-grid" style={{ marginTop: "1rem" }}>
        <label className="admin-field">
          <span>מייל לקוח</span>
          <input className="admin-input" dir="ltr" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} />
        </label>
      </div>
      <div className="admin-actions-row">
        <button type="button" className="admin-btn admin-btn--ghost" disabled={busy || !emailTo.trim()} onClick={() => void previewEmail()}>
          תצוגה מקדימה למייל
        </button>
        <button
          type="button"
          className="admin-btn admin-btn--primary"
          disabled={busy || !emailTo.trim() || !shareUrl}
          onClick={() => void sendEmail()}
        >
          שליחה לאחר אישור
        </button>
      </div>
      {previewHtml ? (
        <iframe title="תצוגה מקדימה" className="admin-email-preview" srcDoc={previewHtml} />
      ) : null}
      {message ? <p className="admin-muted">{message}</p> : null}
      <p className="admin-muted" style={{ fontSize: "0.8rem" }}>
        עסק: {businessName || "—"} · אתר: <span dir="ltr">{websiteUrl}</span>
      </p>
    </section>
  );
}