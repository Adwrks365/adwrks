import { after } from "next/server";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { agencyLeadFromVisibilityReport } from "@/lib/admin/lead-from-visibility-report";
import { persistAgencyLeadIfEnabled } from "@/lib/admin/leads-server";
import {
  verifyReportEmail,
  type ReportEmailSnapshot,
} from "@/lib/business-visibility/report-email-snapshot";
import { sendReportEmails } from "@/lib/email/send-report-email";

export const runtime = "nodejs";
export const maxDuration = 30;

const SENT_COOKIE = "bv_report_email_sent";
const MAX_BODY_BYTES = 256 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Per-instance guard; the cookie covers repeat sends from the same browser across instances. */
const sentOrSending = new Map<string, number>();
const MEMORY_TTL_MS = 1000 * 60 * 60 * 24;

function rememberedRecently(checkId: string): boolean {
  const at = sentOrSending.get(checkId);
  if (at == null) return false;
  if (Date.now() - at > MEMORY_TTL_MS) {
    sentOrSending.delete(checkId);
    return false;
  }
  return true;
}

type Body = {
  snapshot?: ReportEmailSnapshot;
  token?: string;
  email?: string;
  name?: string;
  privacyConsent?: boolean | string;
  website?: string;
};

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, message: "invalid_body" }, { status: 413 });
  }
  let body: Body;
  try {
    body = JSON.parse(raw) as Body;
  } catch {
    return NextResponse.json({ ok: false, message: "invalid_body" }, { status: 400 });
  }

  if (body.website?.trim()) return NextResponse.json({ ok: true });

  const email = (body.email ?? "").trim().slice(0, 254);
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, message: "invalid_email" }, { status: 400 });
  }
  const consent = body.privacyConsent === true || body.privacyConsent === "on" || body.privacyConsent === "true";
  if (!consent) {
    return NextResponse.json({ ok: false, message: "consent_required" }, { status: 400 });
  }

  const snapshot = body.snapshot;
  if (!snapshot || typeof snapshot.checkId !== "string" || !verifyReportEmail(snapshot, body.token ?? "")) {
    return NextResponse.json({ ok: false, message: "invalid_report" }, { status: 400 });
  }

  const e2eCapture = process.env.AGENCY_LEADS_E2E_CAPTURE === "1";
  let sentIds: string[] = [];
  if (!e2eCapture) {
    const jar = await cookies();
    sentIds = (jar.get(SENT_COOKIE)?.value ?? "").split(",").filter(Boolean);
  }
  if (sentIds.includes(snapshot.checkId) || rememberedRecently(snapshot.checkId)) {
    return NextResponse.json({ ok: true, alreadySent: true });
  }

  sentOrSending.set(snapshot.checkId, Date.now());
  const name = (body.name ?? "").trim().slice(0, 200) || null;
  const result = await sendReportEmails(snapshot, { email, name });
  if (!result.ok) {
    sentOrSending.delete(snapshot.checkId);
    return NextResponse.json(
      { ok: false, message: result.reason === "missing-config" ? "unavailable" : "send_failed" },
      { status: 503 },
    );
  }

  const referer = request.headers.get("referer")?.trim();
  const leadPayload = agencyLeadFromVisibilityReport({
    email,
    name,
    checkId: snapshot.checkId,
    pageUrl: referer || undefined,
    pagePath: referer ? (() => {
      try {
        return new URL(referer).pathname;
      } catch {
        return undefined;
      }
    })() : undefined,
  });
  if (process.env.AGENCY_LEADS_E2E_CAPTURE === "1") {
    await persistAgencyLeadIfEnabled(leadPayload);
  } else {
    after(() => persistAgencyLeadIfEnabled(leadPayload));
  }

  const response = NextResponse.json({ ok: true, alreadySent: false });
  if (!e2eCapture) {
    response.cookies.set(SENT_COOKIE, [...sentIds, snapshot.checkId].slice(-20).join(","), {
      httpOnly: true,
      sameSite: "lax",
      secure: Boolean(process.env.VERCEL),
      path: "/api/visibility-report-email",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return response;
}
