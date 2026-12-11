import { NextResponse } from "next/server";
import { assertAdminMutationRequest } from "@/lib/admin/admin-csrf";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";
import { appendDeliveryEvent, listDeliveryEvents } from "@/lib/professional-audit/delivery-log";
import {
  createProfessionalAuditShare,
  listProfessionalAuditShares,
  professionalAuditShareStoreMode,
  revokeProfessionalAuditShare,
} from "@/lib/professional-audit/share-store";

type Ctx = { params: Promise<{ checkId: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const session = await getAgencySession();
  if (!session || session.role !== "admin") return NextResponse.json({ ok: false }, { status: 403 });

  const { checkId } = await ctx.params;
  const lane = getAgencyDataLane();
  const mode = professionalAuditShareStoreMode();
  if (mode === "disabled") {
    return NextResponse.json({ ok: true, mode, shares: [], deliveries: [] });
  }

  const supabase = await createAdminServerClient();
  const { data: run } = await supabase
    .from("agency_check_runs")
    .select("check_id")
    .eq("check_id", checkId)
    .eq("data_lane", lane)
    .eq("tool_id", "professional_audit")
    .maybeSingle();
  if (!run) return NextResponse.json({ ok: false, code: "not_found" }, { status: 404 });

  const [shares, deliveries] = await Promise.all([
    listProfessionalAuditShares(checkId, lane),
    listDeliveryEvents(checkId, lane),
  ]);
  return NextResponse.json({ ok: true, mode, shares, deliveries });
}

export async function POST(request: Request, ctx: Ctx) {
  const session = await getAgencySession();
  if (!session || session.role !== "admin") return NextResponse.json({ ok: false }, { status: 403 });
  if (!assertAdminMutationRequest(request)) return NextResponse.json({ ok: false, code: "csrf" }, { status: 403 });

  const mode = professionalAuditShareStoreMode();
  if (mode === "disabled") {
    return NextResponse.json(
      {
        ok: false,
        code: "share_store_disabled",
        message:
          "שיתוף כבוי בשרת. הגדירו PROFESSIONAL_AUDIT_REPORT_SHARE_SQL=1 ב-Vercel Production (או MOCK_DIR מקומי) ופרסמו מחדש — לא נדרש SQL נוסף אם הטבלאות כבר קיימות.",
      },
      { status: 503 },
    );
  }

  const { checkId } = await ctx.params;
  const lane = getAgencyDataLane();
  const supabase = await createAdminServerClient();
  const { data: run } = await supabase
    .from("agency_check_runs")
    .select("check_id")
    .eq("check_id", checkId)
    .eq("data_lane", lane)
    .eq("tool_id", "professional_audit")
    .maybeSingle();

  if (!run) return NextResponse.json({ ok: false, code: "not_found" }, { status: 404 });

  const body = (await request.json().catch(() => ({}))) as { ttlDays?: number };
  const created = await createProfessionalAuditShare({
    checkId,
    dataLane: lane,
    ttlDays: body.ttlDays,
    createdBy: session.email ?? session.user.id,
  });
  if (!created.ok) return NextResponse.json({ ok: false, code: created.code }, { status: 500 });

  const origin = new URL(request.url).origin;
  const shareUrl = `${origin}/report/audit/${created.token}/`;

  await appendDeliveryEvent({
    checkId,
    dataLane: lane,
    kind: "share_created",
    meta: {
      shareId: created.share.shareId,
      expiresAt: created.share.expiresAt,
      ttlDays: body.ttlDays ?? 30,
    },
  });

  return NextResponse.json({
    ok: true,
    share: created.share,
    shareUrl,
    mode,
    /** Token shown once — not stored in logs */
    tokenOnce: created.token,
  });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const session = await getAgencySession();
  if (!session || session.role !== "admin") return NextResponse.json({ ok: false }, { status: 403 });
  if (!assertAdminMutationRequest(request)) return NextResponse.json({ ok: false, code: "csrf" }, { status: 403 });

  const { checkId } = await ctx.params;
  const body = (await request.json()) as { shareId?: string };
  if (!body.shareId) return NextResponse.json({ ok: false }, { status: 400 });

  const lane = getAgencyDataLane();
  const revoked = await revokeProfessionalAuditShare(body.shareId, checkId);
  if (revoked) {
    await appendDeliveryEvent({
      checkId,
      dataLane: lane,
      kind: "share_revoked",
      meta: { shareId: body.shareId },
    });
  }
  return NextResponse.json({ ok: revoked });
}