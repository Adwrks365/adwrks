import { NextResponse } from "next/server";
import { assertAdminMutationRequest } from "@/lib/admin/admin-csrf";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";
import { loadClientReportByCheckId } from "@/lib/professional-audit/load-client-report";
import { appendDeliveryEvent, emailIdempotencySeen } from "@/lib/professional-audit/delivery-log";
import {
  buildProfessionalAuditEmail,
  isProfessionalAuditEmailAddress,
  sendProfessionalAuditEmail,
} from "@/lib/professional-audit/send-professional-audit-email";

type Ctx = { params: Promise<{ checkId: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const session = await getAgencySession();
  if (!session || session.role !== "admin") return NextResponse.json({ ok: false }, { status: 403 });
  if (!assertAdminMutationRequest(request)) return NextResponse.json({ ok: false, code: "csrf" }, { status: 403 });

  const { checkId } = await ctx.params;
  const lane = getAgencyDataLane();
  const body = (await request.json()) as {
    to?: string;
    shareUrl?: string;
    previewOnly?: boolean;
    confirmSend?: boolean;
    idempotencyKey?: string;
    subject?: string;
    bodyText?: string;
    bodyHtml?: string;
  };

  const supabase = await createAdminServerClient();
  const { data: run } = await supabase
    .from("agency_check_runs")
    .select("check_id")
    .eq("check_id", checkId)
    .eq("data_lane", lane)
    .eq("tool_id", "professional_audit")
    .maybeSingle();
  if (!run) return NextResponse.json({ ok: false, code: "not_found" }, { status: 404 });

  const report = await loadClientReportByCheckId(checkId, lane);
  if (!report) return NextResponse.json({ ok: false, code: "no_report" }, { status: 400 });

  const to = body.to?.trim() ?? "";
  const shareUrl = body.shareUrl?.trim() ?? "";
  if (!to) return NextResponse.json({ ok: false, code: "missing_to", messageHe: "יש להזין כתובת מייל." }, { status: 400 });
  if (!isProfessionalAuditEmailAddress(to)) {
    return NextResponse.json({ ok: false, code: "invalid_to", messageHe: "כתובת המייל אינה תקינה." }, { status: 400 });
  }

  const built = buildProfessionalAuditEmail({
    businessName: report.businessName,
    websiteUrl: report.websiteUrl,
    shareUrl: shareUrl || report.websiteUrl,
    checkedAt: report.checkedAt,
    reportLanguage: report.reportLanguage,
    recipientName: undefined,
    subjectOverride: body.subject,
    bodyTextOverride: body.bodyText,
    bodyHtmlOverride: body.bodyHtml,
  });

  if (body.previewOnly) {
    await appendDeliveryEvent({
      checkId,
      dataLane: lane,
      kind: "email_preview",
      meta: { to },
    });
    return NextResponse.json({
      ok: true,
      preview: true,
      subject: built.subject,
      html: built.html,
      text: built.text,
    });
  }

  if (!body.confirmSend) {
    return NextResponse.json({ ok: false, code: "confirm_required" }, { status: 400 });
  }
  if (!shareUrl) {
    return NextResponse.json({ ok: false, code: "share_url_required" }, { status: 400 });
  }

  const idem = body.idempotencyKey?.trim();
  if (idem && (await emailIdempotencySeen(idem))) {
    return NextResponse.json({ ok: false, code: "duplicate", messageHe: "מייל זה כבר נשלח בעבר (idempotency)." }, { status: 409 });
  }

  const sent = await sendProfessionalAuditEmail({
    checkId,
    to,
    subject: built.subject,
    html: built.html,
    text: built.text,
    shareUrl,
  });

  if (!sent.ok) {
    const liveOff = process.env.PROFESSIONAL_AUDIT_EMAIL_LIVE?.trim() !== "1";
    if (sent.reason === "missing-config" && liveOff) {
      return NextResponse.json(
        {
          ok: false,
          code: "live_send_disabled",
          messageHe: "שליחה חיה כבויה — הגדירו PROFESSIONAL_AUDIT_EMAIL_LIVE=1 ב-Vercel Production לאחר אישור.",
        },
        { status: 403 },
      );
    }
    const status = sent.reason === "missing-config" ? 503 : 502;
    const messageHe =
      sent.reason === "provider-error"
        ? "ספק המייל (Resend) דחה את הבקשה — בדקו הגדרות וכתובת שולח."
        : "שליחת המייל אינה זמינה — חסרה הגדרה בשרת.";
    return NextResponse.json({ ok: false, code: sent.reason, providerStatus: sent.providerStatus, messageHe }, { status });
  }

  await appendDeliveryEvent({
    checkId,
    dataLane: lane,
    kind: sent.mock ? "email_mock" : "email_sent",
    meta: {
      to,
      idempotencyKey: idem ?? null,
      subject: built.subject,
      providerMessageId: sent.providerMessageId ?? null,
    },
  });

  return NextResponse.json({
    ok: true,
    mock: sent.mock,
    providerMessageId: sent.providerMessageId ?? null,
    messageHe: sent.mock
      ? "תצוגת המייל נשמרה ב-mock — לא נשלח לספק."
      : "בקשת השליחה נקלטה ב-Resend. זה אינו אישור שהנמען קיבל את ההודעה.",
  });
}