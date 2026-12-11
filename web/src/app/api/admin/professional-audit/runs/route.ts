import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { assertAdminMutationRequest } from "@/lib/admin/admin-csrf";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";
import {
  buildProfessionalAuditEstimate,
  professionalAuditReserveUsd,
} from "@/lib/professional-audit/cost-estimate";
import { validateProfessionalAuditInput } from "@/lib/professional-audit/orchestrator";
import { randomUUID } from "node:crypto";
import { releaseProfessionalBudget, reserveProfessionalBudget } from "@/lib/professional-audit/professional-budget";
import {
  lookupProfessionalAuditIdempotency,
  registerProfessionalAuditIdempotency,
} from "@/lib/professional-audit/run-advance-atomic";
import { initialRunState, type ProfessionalRunState } from "@/lib/professional-audit/run-state";
import type { ProfessionalAuditInput } from "@/lib/professional-audit/types";

function idempotencyKeyFor(userId: string, input: ProfessionalAuditInput): string {
  const raw = [userId, input.websiteUrl, input.moduleIds.join(","), new Date().toISOString().slice(0, 10)].join("|");
  return createHash("sha256").update(raw).digest("hex").slice(0, 40);
}

export async function POST(request: Request) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ ok: false, code: "forbidden" }, { status: 403 });
  if (!assertAdminMutationRequest(request)) return NextResponse.json({ ok: false, code: "csrf" }, { status: 403 });

  const body = (await request.json()) as ProfessionalAuditInput & {
    approved?: boolean;
    idempotencyKey?: string;
  };
  if (!body.approved) return NextResponse.json({ ok: false, code: "approval_required" }, { status: 400 });

  const validated = await validateProfessionalAuditInput(body);
  if (!validated.ok) return NextResponse.json({ ok: false, code: validated.code }, { status: 400 });

  const estimate = buildProfessionalAuditEstimate(validated.input.moduleIds, validated.input);
  if (estimate.totalUsdMax > 0 && !estimate.paidProvidersReady) {
    const onlyFree = estimate.modules.every((m) => m.costUsdMax === 0);
    if (!onlyFree) return NextResponse.json({ ok: false, code: "paid_provider_blocked" }, { status: 403 });
  }

  const idem = body.idempotencyKey?.trim() || idempotencyKeyFor(session.user.id, validated.input);
  const dataLane = getAgencyDataLane();
  const existing = await lookupProfessionalAuditIdempotency(idem, dataLane);
  if (existing.duplicate && existing.checkId) {
    return NextResponse.json({
      ok: true,
      checkId: existing.checkId,
      dataLane,
      duplicate: true,
    });
  }
  const checkId = randomUUID();
  const reserveUsd = professionalAuditReserveUsd(estimate);
  const reserve = await reserveProfessionalBudget(checkId, reserveUsd);
  if (!reserve.ok) return NextResponse.json({ ok: false, code: reserve.code }, { status: 403 });

  const state = initialRunState(validated.input, idem);
  state.budget = {
    estimateUsd: reserveUsd,
    reservedUsd: reserve.reservedUsd,
    actualUsd: 0,
  };
  const supabase = await createAdminServerClient();
  const { data: inserted, error: insertError } = await supabase
    .from("agency_check_runs")
    .insert({
      check_id: checkId,
      tool_id: "professional_audit",
      lane: "professional",
      data_lane: dataLane,
      website_url: validated.input.websiteUrl,
      locale: validated.input.market.language,
      status: "pending",
      schema_version: "b2.1",
      components: validated.input.moduleIds,
      lead_id: validated.input.leadId || null,
      created_by: session.user.id,
      result_json: state,
    })
    .select("check_id")
    .single();

  if (insertError || !inserted?.check_id) {
    await releaseProfessionalBudget(checkId);
    console.error("[professional-audit] insert_failed", { code: insertError?.code });
    return NextResponse.json({ ok: false, code: "persist_failed" }, { status: 500 });
  }

  const idemReg = await registerProfessionalAuditIdempotency(idem, dataLane, checkId);
  if (!idemReg.ok) {
    console.warn("[professional-audit] idempotency_register_failed", idemReg.code);
  }

  return NextResponse.json({
    ok: true,
    checkId: inserted.check_id,
    dataLane,
    budgetLane: "professional",
    estimate,
    runState: state,
  });
}