import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { SITE } from "@/lib/site";
import type { ReportEmailSnapshot } from "@/lib/business-visibility/report-email-snapshot";
import { buildReportEmail, type ReportEmailRequester } from "@/lib/business-visibility/report-email-template";

export type ReportEmailSendResult =
  | { ok: true; mock: boolean }
  | { ok: false; reason: "missing-config" | "provider-error" };

/** Local QA only: messages are written to this folder instead of being sent. Never on Vercel production. */
export function reportEmailMockDir(): string | null {
  const dir = process.env.REPORT_EMAIL_MOCK_DIR?.trim();
  if (!dir || process.env.VERCEL_ENV === "production") return null;
  return dir;
}

async function resendSend(body: Record<string, unknown>): Promise<boolean> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("[report-email] email provider rejected message", {
      status: response.status,
      detail: detail.slice(0, 200),
    });
  }
  return response.ok;
}

/** The requester's copy, then the team copy with the requester's details. */
export async function sendReportEmails(
  snapshot: ReportEmailSnapshot,
  requester: ReportEmailRequester,
): Promise<ReportEmailSendResult> {
  const e2eMock = process.env.REPORT_EMAIL_E2E_MOCK?.trim();
  if (e2eMock === "fail") {
    return { ok: false, reason: "provider-error" };
  }

  const user = buildReportEmail(snapshot, "user", requester);
  const team = buildReportEmail(snapshot, "team", requester);

  const mockDir = reportEmailMockDir();
  if (mockDir) {
    await mkdir(/* turbopackIgnore: true */ mockDir, { recursive: true });
    const base = path.join(/* turbopackIgnore: true */ mockDir, snapshot.checkId);
    await writeFile(`${base}-user.html`, user.html, "utf8");
    await writeFile(`${base}-team.html`, team.html, "utf8");
    await writeFile(
      `${base}-sent.json`,
      JSON.stringify(
        [
          { to: [requester.email], subject: user.subject },
          { to: [SITE.email], reply_to: requester.email, subject: team.subject },
        ],
        null,
        2,
      ),
      "utf8",
    );
    return { ok: true, mock: true };
  }

  const from = process.env.CONTACT_FORM_FROM?.trim();
  if (!process.env.RESEND_API_KEY?.trim() || !from) return { ok: false, reason: "missing-config" };

  const userOk = await resendSend({ from, to: [requester.email], subject: user.subject, html: user.html, text: user.text });
  if (!userOk) return { ok: false, reason: "provider-error" };

  const teamOk = await resendSend({
    from,
    to: [SITE.email],
    reply_to: requester.email,
    subject: team.subject,
    html: team.html,
    text: team.text,
  });
  if (!teamOk) console.error("[report-email] team copy failed", { checkId: snapshot.checkId });
  return { ok: true, mock: false };
}
