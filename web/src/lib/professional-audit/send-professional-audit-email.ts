import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { SITE } from "@/lib/site";

export type ProfessionalAuditEmailPayload = {
  checkId: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  shareUrl?: string;
};

export type ProfessionalAuditEmailResult =
  | { ok: true; mock: boolean; providerMessageId?: string }
  | { ok: false; reason: "missing-config" | "invalid" | "provider-error" | "duplicate"; providerStatus?: number };

export function isProfessionalAuditEmailAddress(to: string): boolean {
  const t = to.trim();
  if (!t || t.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t);
}

function mockDir(): string | null {
  const dir = process.env.PROFESSIONAL_AUDIT_EMAIL_MOCK_DIR?.trim();
  if (!dir || process.env.VERCEL_ENV === "production") return null;
  return dir;
}

export function professionalAuditEmailSiteOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    SITE.domain;
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw.replace(/\/$/, "");
  return `https://${raw.replace(/\/$/, "")}`;
}

function formatAuditDate(iso: string, lang: "he" | "en"): string {
  try {
    return new Intl.DateTimeFormat(lang === "en" ? "en-IL" : "he-IL", {
      dateStyle: "long",
      timeZone: "Asia/Jerusalem",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function defaultCopy(lang: "he" | "en", businessName: string, websiteUrl: string, checkedAt: string, shareUrl: string) {
  const auditDate = formatAuditDate(checkedAt, lang);
  if (lang === "en") {
    return {
      subject: "Your website audit report | ADWRKS 365",
      text: `Hello,

Following the professional audit we performed for your website, we prepared a report summarizing findings, data, and recommendations for improving your site and digital presence.

Website: ${websiteUrl}
Business: ${businessName}
Audit date: ${auditDate}

View the full report via the secure link below (the report is not attached as a PDF):

${shareUrl}

We are happy to answer any questions and help implement the recommendations.

Best regards,
ADWRKS 365 Team
${SITE.phoneDisplay} · ${SITE.email} · ${SITE.domain.replace(/^https?:\/\//, "")}`,
      htmlIntro:
        "Following the professional audit we performed for your website, we prepared a report summarizing findings, data, and recommendations for improving your site and digital presence.",
      htmlLinkNote: "The report is available via a secure link (not attached as a PDF).",
      cta: "View secure report",
      signoff: "Best regards,<br/>ADWRKS 365 Team",
      dir: "ltr" as const,
      greeting: "Hello,",
    };
  }
  return {
    subject: "דוח בדיקת האתר שלכם | ADWRKS 365",
    text: `שלום,

בהמשך לבדיקה המקצועית שביצענו עבור האתר שלכם, הכנו עבורכם דוח המרכז את הממצאים, הנתונים וההמלצות שלנו לשיפור האתר והפעילות הדיגיטלית.

עסק: ${businessName}
כתובת האתר: ${websiteUrl}
תאריך הבדיקה: ${auditDate}

לצפייה בדוח המלא — קישור מאובטח (הדוח אינו מצורף כקובץ PDF):

${shareUrl}

נשמח לעמוד לרשותכם בכל שאלה ולסייע ביישום ההמלצות.

בברכה,
צוות ADWRKS 365
${SITE.phoneDisplay} · ${SITE.email} · ${SITE.domain.replace(/^https?:\/\//, "")}`,
    htmlIntro:
      "בהמשך לבדיקה המקצועית שביצענו עבור האתר שלכם, הכנו עבורכם דוח המרכז את הממצאים, הנתונים וההמלצות שלנו לשיפור האתר והפעילות הדיגיטלית.",
    htmlLinkNote: "הדוח זמין בקישור מאובטח (לא מצורף כקובץ PDF).",
    cta: "צפייה בדוח המאובטח",
    signoff: "בברכה,<br/>צוות ADWRKS 365",
    dir: "rtl" as const,
    greeting: "שלום,",
  };
}

export function buildProfessionalAuditEmail(input: {
  businessName: string;
  websiteUrl: string;
  shareUrl: string;
  checkedAt: string;
  reportLanguage?: "he" | "en";
  recipientName?: string;
  subjectOverride?: string;
  bodyTextOverride?: string;
  bodyHtmlOverride?: string;
}): Omit<ProfessionalAuditEmailPayload, "checkId" | "to"> {
  const lang = input.reportLanguage === "en" ? "en" : "he";
  const defaults = defaultCopy(lang, input.businessName, input.websiteUrl, input.checkedAt, input.shareUrl);
  const greeting =
    input.recipientName?.trim() ?
      lang === "en" ?
        `Hello ${input.recipientName.trim()},`
      : `שלום ${input.recipientName.trim()},`
    : defaults.greeting;

  const subject = input.subjectOverride?.trim() || defaults.subject;
  const text = input.bodyTextOverride?.trim() || defaults.text.replace(/^שלום,\n|^Hello,\n/, `${greeting}\n\n`);

  if (input.bodyHtmlOverride?.trim()) {
    return { subject, html: input.bodyHtmlOverride.trim(), text };
  }

  const origin = professionalAuditEmailSiteOrigin();
  const logoUrl = `${origin}${SITE.logoFull}`;
  const auditDate = formatAuditDate(input.checkedAt, lang);

  const html = `<!DOCTYPE html><html lang="${lang}" dir="${defaults.dir}"><body style="margin:0;padding:0;background:#f5f5f5">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f5f5;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="560" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:8px;padding:28px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65;color:#1a1a1a;direction:${defaults.dir}">
<tr><td align="center" style="padding-bottom:16px"><img src="${escapeHtml(logoUrl)}" alt="ADWRKS 365" width="180" style="max-width:180px;height:auto;display:block" /></td></tr>
<tr><td><p style="margin:0 0 12px">${escapeHtml(greeting)}</p>
<p style="margin:0 0 12px">${defaults.htmlIntro}</p>
<p style="margin:0 0 8px"><strong>${lang === "en" ? "Business" : "עסק"}:</strong> ${escapeHtml(input.businessName)}</p>
<p style="margin:0 0 8px"><strong>${lang === "en" ? "Website" : "אתר"}:</strong> <span dir="ltr">${escapeHtml(input.websiteUrl)}</span></p>
<p style="margin:0 0 16px"><strong>${lang === "en" ? "Audit date" : "תאריך הבדיקה"}:</strong> ${escapeHtml(auditDate)}</p>
<p style="margin:0 0 16px;color:#555;font-size:14px">${defaults.htmlLinkNote}</p>
<p style="margin:0 0 20px;text-align:center"><a href="${escapeHtml(input.shareUrl)}" style="display:inline-block;background:#1a1a1a;color:#fff;text-decoration:none;padding:12px 22px;border-radius:6px;font-weight:bold">${defaults.cta}</a></p>
<p style="margin:0 0 8px;font-size:14px;color:#555">${lang === "en" ? "Or copy this link:" : "או העתיקו את הקישור:"}<br/><span dir="ltr">${escapeHtml(input.shareUrl)}</span></p>
<p style="margin:20px 0 8px">${lang === "en" ? "We are happy to answer any questions and help implement the recommendations." : "נשמח לעמוד לרשותכם בכל שאלה ולסייע ביישום ההמלצות."}</p>
<p style="margin:0 0 16px">${defaults.signoff}</p>
<p style="margin:0;font-size:14px;color:#555">${escapeHtml(SITE.phoneDisplay)} · <span dir="ltr">${escapeHtml(SITE.email)}</span> · <span dir="ltr">${escapeHtml(SITE.domain)}</span></p>
</td></tr></table></td></tr></table></body></html>`;

  return { subject, html, text };
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function sendProfessionalAuditEmail(
  payload: ProfessionalAuditEmailPayload,
): Promise<ProfessionalAuditEmailResult> {
  const to = payload.to.trim();
  if (!isProfessionalAuditEmailAddress(to)) return { ok: false, reason: "invalid" };

  const dir = mockDir();
  if (dir) {
    await mkdir(dir, { recursive: true });
    const base = path.join(/* turbopackIgnore: true */ dir, payload.checkId);
    await writeFile(`${base}-${Date.now()}.html`, payload.html, "utf8");
    await writeFile(
      `${base}-meta.json`,
      JSON.stringify({ to, subject: payload.subject, hasShareUrl: Boolean(payload.shareUrl) }, null, 2),
      "utf8",
    );
    return { ok: true, mock: true };
  }

  if (process.env.PROFESSIONAL_AUDIT_EMAIL_LIVE?.trim() !== "1") {
    return { ok: false, reason: "missing-config" };
  }

  const from = process.env.CONTACT_FORM_FROM?.trim();
  const key = process.env.RESEND_API_KEY?.trim();
  if (!from || !key) return { ok: false, reason: "missing-config" };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    }),
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) {
    console.error("[professional-audit-email] Resend rejected request", { status: res.status, checkId: payload.checkId });
    return { ok: false, reason: "provider-error", providerStatus: res.status };
  }

  let providerMessageId: string | undefined;
  try {
    const json = (await res.json()) as { id?: string };
    if (json.id) providerMessageId = json.id;
  } catch {
    /* optional */
  }

  return { ok: true, mock: false, providerMessageId };
}