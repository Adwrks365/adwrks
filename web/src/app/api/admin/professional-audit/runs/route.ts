import { NextResponse } from "next/server";
import { assertAdminMutationRequest } from "@/lib/admin/admin-csrf";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";
import { buildProfessionalAuditEstimate } from "@/lib/professional-audit/cost-estimate";
import { runProfessionalAudit, validateProfessionalAuditInput } from "@/lib/professional-audit/orchestrator";
import type { ProfessionalAuditInput } from "@/lib/professional-audit/types";

export async function POST(request: Request) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  if (session.role !== "admin") {
    return NextResponse.json({ ok: false, code: "forbidden" }, { status: 403 });
  }
  if (!assertAdminMutationRequest(request)) {
    return NextResponse.json({ ok: false, code: "csrf" }, { status: 403 });
  }

  const body = (await request.json()) as ProfessionalAuditInput & { approved?: boolean };
  if (!body.approved) {
    return NextResponse.json({ ok: false, code: "approval_required" }, { status: 400 });
  }

  const validated = await validateProfessionalAuditInput(body);
  if (!validated.ok) return NextResponse.json({ ok: false, code: validated.code }, { status: 400 });

  const estimate = buildProfessionalAuditEstimate(validated.input.moduleIds);
  if (estimate.totalUsdMax > 0 && !estimate.paidProvidersReady) {
    const onlyFree = estimate.modules.every((m) => m.costUsdMax === 0);
    if (!onlyFree) {
      return NextResponse.json({ ok: false, code: "paid_provider_blocked" }, { status: 403 });
    }
  }

  const supabase = await createAdminServerClient();
  const lane = getAgencyDataLane();
  const { data: inserted, error: insertError } = await supabase
    .from("agency_check_runs")
    .insert({
      tool_id: "professional_audit",
      lane: "professional",
      data_lane: lane,
      website_url: validated.input.websiteUrl,
      locale: validated.input.market.language,
      status: "running",
      schema_version: "b2.0",
      components: validated.input.moduleIds,
      lead_id: validated.input.leadId || null,
      created_by: session.user.id,
    })
    .select("check_id")
    .single();

  if (insertError || !inserted?.check_id) {
    console.error("[professional-audit] insert_failed", { code: insertError?.code });
    return NextResponse.json({ ok: false, code: "persist_failed" }, { status: 500 });
  }

  let report;
  try {
    report = await runProfessionalAudit(validated.input, {
      checkId: inserted.check_id,
      approvedToExecute: true,
    });
  } catch (e) {
    await supabase
      .from("agency_check_runs")
      .update({ status: "failed", completed_at: new Date().toISOString() })
      .eq("check_id", inserted.check_id);
    const code = e instanceof Error ? e.message : "run_failed";
    return NextResponse.json({ ok: false, code }, { status: 500 });
  }

  const dbStatus =
    report.overallStatus === "completed"
      ? "completed"
      : report.overallStatus === "partial"
        ? "completed"
        : "failed";

  await supabase
    .from("agency_check_runs")
    .update({
      status: dbStatus,
      result_json: report,
      completed_at: new Date().toISOString(),
      cost_micros: Math.round((report.costEstimateUsd ?? 0) * 1_000_000),
    })
    .eq("check_id", inserted.check_id);

  return NextResponse.json({
    ok: true,
    checkId: inserted.check_id,
    report,
    estimate,
  });
}