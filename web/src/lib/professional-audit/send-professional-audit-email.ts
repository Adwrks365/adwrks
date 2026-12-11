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
  | { ok: true; mock: boolean }
  | { ok: false; reason: "missing-config" | "invalid" | "provider-error" | "duplicate" };

function mockDir(): string | null {
  const dir = process.env.PROFESSIONAL_AUDIT_EMAIL_MOCK_DIR?.trim();
  if (!dir || process.env.VERCEL_ENV === "production") return null;
  return dir;
}

export function buildProfessionalAuditEmail(input: {
  businessName: string;
  websiteUrl: string;
  shareUrl: string;
  recipientName?: string;
  subjectOverride?: string;
  bodyTextOverride?: string;
  bodyHtmlOverride?: string;
}): Omit<ProfessionalAuditEmailPayload, "checkId" | "to"> {
  const greeting = input.recipientName?.trim() ? `שלום ${input.recipientName.trim()},` : "שלום,";
  const subject = input.subjectOverride?.trim() || `דוח בדיקה מקצועית — ${input.businessName}`;
  const text =
    input.bodyTextOverride?.trim() ||
    `${greeting}

מצורף קישור לדוח בדיקה מקצועית עבור ${input.businessName} (${input.websiteUrl}).

${input.shareUrl}

בברכה,
${SITE.name}
${SITE.domain}`;
  const html =
    input.bodyHtmlOverride?.trim() ||
    `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.6">
<p>${greeting}</p>
<p>מצורף קישור לדוח בדיקה מקצועית עבור <strong>${escapeHtml(input.businessName)}</strong> (<span dir="ltr">${escapeHtml(input.websiteUrl)}</span>).</p>
<p><a href="${escapeHtml(input.shareUrl)}">צפייה בדוח</a></p>
<p>בברכה,<br/>${escapeHtml(SITE.name)} — ${escapeHtml(SITE.tagline)}</p>
<p>${escapeHtml(SITE.phoneDisplay)} · <span dir="ltr">${escapeHtml(SITE.email)}</span></p>
</div>`;
  return { subject, html, text };
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function sendProfessionalAuditEmail(
  payload: ProfessionalAuditEmailPayload,
): Promise<ProfessionalAuditEmailResult> {
  const to = payload.to.trim();
  if (!to || !to.includes("@")) return { ok: false, reason: "invalid" };

  const dir = mockDir();
  if (dir) {
    await mkdir(dir, { recursive: true });
    const base = path.join(/* turbopackIgnore: true */ dir, payload.checkId);
    await writeFile(`${base}-${Date.now()}.html`, payload.html, "utf8");
    await writeFile(
      `${base}-meta.json`,
      JSON.stringify({ to, subject: payload.subject, shareUrl: payload.shareUrl }, null, 2),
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
  if (!res.ok) return { ok: false, reason: "provider-error" };
  return { ok: true, mock: false };
}