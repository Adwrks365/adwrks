"use client";

import { useState } from "react";
import Link from "next/link";
import { professionalAuditShareStoreMode } from "@/lib/professional-audit/share-store-mode";
import {
  buildWaMeUrl,
  defaultAuditWhatsAppMessage,
  normalizePhoneForWaMe,
} from "@/lib/professional-audit/phone-wa-me";

type Props = {
  checkId: string;
  websiteUrl: string;
  businessName?: string;
  status: string;
  leadEmail?: string;
  leadPhone?: string;
  pdfTargetId?: string;
  compact?: boolean;
};

export function ProfessionalAuditReportActions({
  checkId,
  websiteUrl,
  businessName,
  status,
  leadEmail,
  leadPhone,
  pdfTargetId = "admin-audit-report-root",
  compact,
}: Props) {
  const shareMode = professionalAuditShareStoreMode();
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [emailTo, setEmailTo] = useState(leadEmail ?? "");
  const [waPhone, setWaPhone] = useState(leadPhone ?? "");
  const [waMessage, setWaMessage] = useState("");
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showEmail, setShowEmail] = useState(false);
  const [showWa, setShowWa] = useState(false);

  const canDeliver = status === "completed" || status === "partial";
  if (!canDeliver) return null;

  const shareDisabled = shareMode === "disabled";
  const liveShareUrl = shareUrl;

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
      const json = (await res.json()) as { ok?: boolean; shareUrl?: string; message?: string };
      if (!res.ok || !json.ok) {
        setMessage(json.message ?? "יצירת קישור שיתוף אינה זמינה — נדרשת התקנת SQL או mock ל-QA.");
        return;
      }
      const url = json.shareUrl ?? null;
      setShareUrl(url);
      if (url) setWaMessage(defaultAuditWhatsAppMessage(url));
      setMessage("קישור מאובטח נוצר — העתקו עכשיו (לא נשמר בממשק לאחר רענון).");
    } finally {
      setBusy(false);
    }
  };

  const copyShareLink = async () => {
    if (!liveShareUrl) {
      setMessage("יש ליצור קישור שיתוף לפני העתקה.");
      return;
    }
    try {
      await navigator.clipboard.writeText(liveShareUrl);
      setMessage("הקישור הועתק ללוח.");
    } catch {
      setMessage("לא ניתן להעתיק — בחרו והעתיקו ידנית.");
    }
  };

  const downloadPdf = async () => {
    const el = document.getElementById(pdfTargetId);
    if (!el) {
      setMessage("לא נמצא אזור הדוח ל-PDF.");
      return;
    }
    setBusy(true);
    try {
      const { downloadPdfFromElement } = await import("@/lib/professional-audit/download-audit-pdf");
      const name = `adwrks-audit-${(businessName || websiteUrl).slice(0, 28).replace(/\s+/g, "-")}.pdf`;
      await downloadPdfFromElement(el, name);
      setMessage("קובץ PDF הורד (תמונה בדף — טקסט אינו ניתן לחיפוש).");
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
        body: JSON.stringify({ to: emailTo, shareUrl: liveShareUrl ?? "", previewOnly: true }),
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
    if (!window.confirm("לשלוח מייל ללקוח? שליחה חיה מותרת רק עם opt-in בשרת.")) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/email/`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "x-adwrks-admin-action": "1" },
        body: JSON.stringify({
          to: emailTo,
          shareUrl: liveShareUrl ?? "",
          confirmSend: true,
          idempotencyKey: `${checkId}-${emailTo}`,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; messageHe?: string; code?: string };
      if (!res.ok || !json.ok) {
        const code = json.code;
        if (code === "live_send_disabled")
          setMessage("שליחה חיה כבויה בשרת (ברירת מחדל). Mock / תצוגה מקדימה בלבד.");
        else if (code === "share_url_required") setMessage("צרו קישור שיתוף לפני שליחה.");
        else setMessage("שליחה נכשלה.");
        return;
      }
      setMessage(json.messageHe ?? "בוצע.");
    } finally {
      setBusy(false);
    }
  };

  const openWhatsApp = () => {
    const normalized = normalizePhoneForWaMe(waPhone);
    if (!normalized) {
      setMessage("מספר טלפון לא תקין — הזינו מספר בינלאומי או ישראלי.");
      return;
    }
    if (!liveShareUrl) {
      setMessage("צרו קישור שיתוף לפני פתיחת וואטסאפ (אין לשלוח קישור Admin).");
      return;
    }
    const text = waMessage.trim() || defaultAuditWhatsAppMessage(liveShareUrl);
    window.open(buildWaMeUrl(normalized, text), "_blank", "noopener,noreferrer");
    setMessage("נפתחה וואטסאפ — יש לשלוח ידנית; לא אומת ששליחה בוצעה.");
  };

  return (
    <section className={`admin-card admin-card--padded admin-audit-actions${compact ? " admin-audit-actions--compact" : ""}`}>
      <h2 className="admin-card-title">פעולות דוח</h2>
      <p className="admin-muted">
        שיתוף:{" "}
        {shareMode === "sql"
          ? "מוכן (SQL)"
          : shareMode === "file-mock"
            ? "QA mock"
            : "לא פעיל — ממתין להתקנת SQL"}
      </p>
      <div className="admin-actions-row admin-audit-actions__bar">
        <Link className="admin-btn admin-btn--secondary" href={`/admin/professional-audit/${checkId}/report/`}>
          צפייה בדוח ללקוח
        </Link>
        <button type="button" className="admin-btn admin-btn--secondary" disabled={busy} onClick={() => void downloadPdf()}>
          הורדת PDF
        </button>
        <button type="button" className="admin-btn admin-btn--ghost" disabled={busy || shareDisabled} onClick={() => void createShare()}>
          קישור מאובטח
        </button>
        <button type="button" className="admin-btn admin-btn--ghost" disabled={busy || !liveShareUrl} onClick={() => void copyShareLink()}>
          העתקת קישור
        </button>
        <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setShowEmail((v) => !v)}>
          שליחה במייל
        </button>
        <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setShowWa((v) => !v)}>
          וואטסאפ (wa.me)
        </button>
        <button type="button" className="admin-btn admin-btn--ghost" onClick={() => window.print()}>
          הדפסה
        </button>
      </div>
      {liveShareUrl ? (
        <p className="admin-callout admin-callout--ok">
          קישור ללקוח: <span dir="ltr">{liveShareUrl}</span>
        </p>
      ) : null}
      {showEmail ? (
        <div className="admin-audit-actions__panel">
          <label className="admin-field">
            <span>מייל לקוח</span>
            <input className="admin-input" dir="ltr" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} />
          </label>
          <div className="admin-actions-row">
            <button type="button" className="admin-btn admin-btn--ghost" disabled={busy || !emailTo.trim()} onClick={() => void previewEmail()}>
              תצוגה מקדימה
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              disabled={busy || !emailTo.trim() || !liveShareUrl}
              onClick={() => void sendEmail()}
            >
              שליחה לאחר אישור
            </button>
          </div>
          {previewHtml ? <iframe title="תצוגה מקדימה" className="admin-email-preview" srcDoc={previewHtml} /> : null}
        </div>
      ) : null}
      {showWa ? (
        <div className="admin-audit-actions__panel">
          <label className="admin-field">
            <span>טלפון (בינלאומי או 05X)</span>
            <input className="admin-input" dir="ltr" value={waPhone} onChange={(e) => setWaPhone(e.target.value)} />
          </label>
          <label className="admin-field">
            <span>הודעה (ניתנת לעריכה)</span>
            <textarea
              className="admin-input"
              rows={6}
              value={waMessage}
              onChange={(e) => setWaMessage(e.target.value)}
              placeholder={liveShareUrl ? defaultAuditWhatsAppMessage(liveShareUrl) : "צרו קישור שיתוף תחילה"}
            />
          </label>
          <button type="button" className="admin-btn admin-btn--secondary" disabled={!waPhone.trim()} onClick={openWhatsApp}>
            פתיחת וואטסאפ
          </button>
          <p className="admin-muted" style={{ fontSize: "0.85rem" }}>
            פתיחת וואטסאפ אינה שליחה בפועל. אין צירוף PDF אוטומטי — ניתן להוריד PDF ולצרף ידנית.
          </p>
        </div>
      ) : null}
      {message ? <p className="admin-muted">{message}</p> : null}
    </section>
  );
}