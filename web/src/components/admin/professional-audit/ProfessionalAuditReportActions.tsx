"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { formatAdminDateTime } from "@/lib/admin/format-admin-datetime";
import {
  isShareActionsDisabled,
  parseShareStoreModeFromApi,
  shareCapabilityLabelHe,
  shareCreateErrorMessageHe,
  type ShareStoreModeState,
} from "@/lib/professional-audit/share-capability-ui";
import type { DeliveryEvent } from "@/lib/professional-audit/delivery-log";
import type { ShareRecord } from "@/lib/professional-audit/share-store";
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
  reportLanguage?: "he" | "en";
  compact?: boolean;
};

function shareStatusLabel(s: ShareRecord): string {
  if (s.revokedAt) return "בוטל";
  if (Date.parse(s.expiresAt) <= Date.now()) return "פג תוקף";
  return "פעיל";
}

function deliveryKindHe(kind: DeliveryEvent["kind"]): string {
  switch (kind) {
    case "share_created":
      return "נוצר קישור שיתוף";
    case "share_revoked":
      return "בוטל שיתוף";
    case "email_preview":
      return "תצוגה מקדימה למייל";
    case "email_mock":
      return "מייל (mock)";
    case "email_sent":
      return "מייל נשלח";
    default:
      return kind;
  }
}

export function ProfessionalAuditReportActions({
  checkId,
  websiteUrl,
  businessName,
  status,
  leadEmail,
  leadPhone,
  reportLanguage = "he",
  compact,
}: Props) {
  const [shareMode, setShareMode] = useState<ShareStoreModeState>("loading");
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [ttlDays, setTtlDays] = useState(30);
  const [shares, setShares] = useState<ShareRecord[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryEvent[]>([]);
  const [busy, setBusy] = useState(false);
  const [emailTo, setEmailTo] = useState(leadEmail ?? "");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [waPhone, setWaPhone] = useState(leadPhone ?? "");
  const [waMessage, setWaMessage] = useState("");
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showEmail, setShowEmail] = useState(false);
  const [showWa, setShowWa] = useState(false);

  const canDeliver = status === "completed" || status === "partial";

  const reloadMeta = useCallback(async () => {
    const res = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/share/`, {
      credentials: "same-origin",
    });
    const json = (await res.json()) as {
      ok?: boolean;
      mode?: string;
      shares?: ShareRecord[];
      deliveries?: DeliveryEvent[];
    };
    if (res.ok && json.ok) {
      setShareMode(parseShareStoreModeFromApi(json.mode));
      setShares(json.shares ?? []);
      setDeliveries(json.deliveries ?? []);
    } else {
      setShareMode("unknown");
    }
  }, [checkId]);

  useEffect(() => {
    if (leadEmail) setEmailTo(leadEmail);
  }, [leadEmail]);

  useEffect(() => {
    if (leadPhone) setWaPhone(leadPhone);
  }, [leadPhone]);

  useEffect(() => {
    void reloadMeta();
  }, [reloadMeta]);

  useEffect(() => {
    if (!emailSubject) {
      setEmailSubject(
        reportLanguage === "en" ? "Your website audit report | ADWRKS 365" : "דוח בדיקת האתר שלכם | ADWRKS 365",
      );
    }
  }, [reportLanguage, emailSubject]);

  if (!canDeliver) return null;

  const shareDisabled = isShareActionsDisabled(shareMode, busy);
  const liveShareUrl = shareUrl;

  const createShare = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/share/`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "x-adwrks-admin-action": "1" },
        body: JSON.stringify({ ttlDays }),
      });
      const json = (await res.json()) as { ok?: boolean; shareUrl?: string; message?: string; code?: string };
      if (!res.ok || !json.ok) {
        setMessage(shareCreateErrorMessageHe(json.code, json.message));
        return;
      }
      const url = json.shareUrl ?? null;
      setShareUrl(url);
      if (url) setWaMessage(defaultAuditWhatsAppMessage(url));
      setMessage("קישור מאובטח נוצר — העתיקו עכשיו (לא נשמר בממשק לאחר רענון).");
      await reloadMeta();
    } finally {
      setBusy(false);
    }
  };

  const revokeShare = async (shareId: string) => {
    if (!window.confirm("לבטל את קישור השיתוף? לא ניתן לשחזר את אותו token.")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/share/`, {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "x-adwrks-admin-action": "1" },
        body: JSON.stringify({ shareId }),
      });
      const json = (await res.json()) as { ok?: boolean };
      setMessage(json.ok ? "השיתוף בוטל." : "לא ניתן לבטל את השיתוף.");
      await reloadMeta();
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
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/client-report/`, {
        credentials: "same-origin",
      });
      const json = (await res.json()) as { ok?: boolean; report?: import("@/lib/professional-audit/client-report-model").ClientSafeReport };
      if (!res.ok || !json.ok || !json.report) {
        setMessage("לא ניתן לטעון דוח ללקוח ל-PDF.");
        return;
      }
      const { downloadClientAuditPdf } = await import("@/lib/professional-audit/download-client-audit-pdf");
      await downloadClientAuditPdf(json.report);
      setMessage("קובץ PDF ללקוח הורד (תבנית מאובטחת, ללא נתונים פנימיים).");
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
          shareUrl: liveShareUrl ?? "",
          previewOnly: true,
          subject: emailSubject,
          bodyText: emailBody || undefined,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; html?: string };
      if (!res.ok || !json.ok) {
        setMessage("תצוגה מקדימה נכשלה.");
        return;
      }
      setPreviewHtml(json.html ?? null);
      await reloadMeta();
    } finally {
      setBusy(false);
    }
  };

  const sendEmail = async () => {
    if (
      !window.confirm(
        "לאשר שליחת מייל ללקוח? נשלח קישור מאובטח לדוח (לא קובץ PDF מצורף). שליחה חיה דורשת PROFESSIONAL_AUDIT_EMAIL_LIVE=1 בשרת.",
      )
    )
      return;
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
          subject: emailSubject,
          bodyText: emailBody || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        messageHe?: string;
        code?: string;
        providerMessageId?: string;
      };
      if (!res.ok || !json.ok) {
        const code = json.code;
        if (json.messageHe) setMessage(json.messageHe);
        else if (code === "live_send_disabled")
          setMessage("שליחה חיה כבויה בשרת (PROFESSIONAL_AUDIT_EMAIL_LIVE). אפשר תצוגה מקדימה או mock מקומי בלבד.");
        else if (code === "share_url_required") setMessage("צרו קישור שיתוף לפני שליחה.");
        else if (code === "duplicate") setMessage("מייל זה כבר נרשם כנשלח (מניעת כפילות).");
        else if (code === "invalid_to") setMessage("כתובת המייל אינה תקינה.");
        else setMessage("שליחה נכשלה.");
        return;
      }
      const idPart = json.providerMessageId ? ` מזהה Resend: ${json.providerMessageId}` : "";
      setMessage(`${json.messageHe ?? "בוצע."}${idPart}`);
      await reloadMeta();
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
      <p className="admin-muted">שיתוף: {shareCapabilityLabelHe(shareMode)}</p>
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
          הדפסה (טקסט ניתן לחיפוש)
        </button>
      </div>
      <div className="admin-form-grid admin-audit-actions__ttl">
        <label className="admin-field">
          <span>תוקף קישור (ימים)</span>
          <select className="admin-input" value={ttlDays} onChange={(e) => setTtlDays(Number(e.target.value))}>
            <option value={7}>7</option>
            <option value={14}>14</option>
            <option value={30}>30 (מומלץ)</option>
            <option value={60}>60</option>
            <option value={90}>90</option>
          </select>
        </label>
      </div>
      {liveShareUrl ? (
        <p className="admin-callout admin-callout--ok">
          קישור ללקוח (מוצג פעם אחת): <span dir="ltr">{liveShareUrl}</span>
        </p>
      ) : null}
      {shares.length > 0 ? (
        <div className="admin-audit-share-list">
          <h3 className="admin-subtitle">קישורי שיתוף לבדיקה זו</h3>
          <ul>
            {shares.map((s) => (
              <li key={s.shareId}>
                <span>{shareStatusLabel(s)}</span>
                {" · "}
                נוצר {formatAdminDateTime(s.createdAt)}
                {" · "}
                בתוקף עד {formatAdminDateTime(s.expiresAt)}
                {s.revokedAt ? null : (
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost admin-btn--xs"
                    disabled={busy}
                    onClick={() => void revokeShare(s.shareId)}
                  >
                    ביטול
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {deliveries.length > 0 ? (
        <div className="admin-audit-share-list">
          <h3 className="admin-subtitle">היסטוריית מסירה</h3>
          <ul>
            {deliveries.slice(0, 12).map((d) => (
              <li key={d.deliveryId}>
                {deliveryKindHe(d.kind)} · {formatAdminDateTime(d.createdAt)}
                {d.meta.to ? (
                  <>
                    {" "}
                    · <span dir="ltr">{String(d.meta.to)}</span>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {showEmail ? (
        <div className="admin-audit-actions__panel">
          <p className="admin-muted" style={{ fontSize: "0.9rem" }}>
            המייל כולל קישור מאובטח לדוח ללקוח — לא מצורף PDF. יש ליצור קישור שיתוף לפני שליחה.
          </p>
          <label className="admin-field">
            <span>מייל לקוח</span>
            <input className="admin-input" dir="ltr" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} />
          </label>
          <label className="admin-field">
            <span>נושא</span>
            <input className="admin-input" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} />
          </label>
          <label className="admin-field">
            <span>תוכן (טקסט — אופציונלי, ברירת מחדל אוטומטית)</span>
            <textarea className="admin-input" rows={5} value={emailBody} onChange={(e) => setEmailBody(e.target.value)} />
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
            פתיחת וואטסאפ אינה שליחה בפועל ואינה מופיעה כ״נמסר ללקוח״.
          </p>
        </div>
      ) : null}
      {message ? <p className="admin-muted">{message}</p> : null}
    </section>
  );
}