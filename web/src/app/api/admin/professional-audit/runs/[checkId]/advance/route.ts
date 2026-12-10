import { NextResponse } from "next/server";
import { assertAdminMutationRequest } from "@/lib/admin/admin-csrf";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";
import { runProfessionalModuleLive } from "@/lib/professional-audit/run-module";
import {
  buildReportFromState,
  nextQueuedModule,
  type ProfessionalRunState,
} from "@/lib/professional-audit/run-state";
import { settleProfessionalBudget } from "@/lib/professional-audit/professional-budget-mock";
import type { ProfessionalAuditModuleId } from "@/lib/professional-audit/types";

type Ctx = { params: Promise<{ checkId: string }> };

export const maxDuration = 60;

export async function POST(request: Request, ctx: Ctx) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ ok: false, code: "forbidden" }, { status: 403 });
  if (!assertAdminMutationRequest(request)) return NextResponse.json({ ok: false, code: "csrf" }, { status: 403 });

  const { checkId } = await ctx.params;
  const lane = getAgencyDataLane();
  const supabase = await createAdminServerClient();

  const { data: row, error } = await supabase
    .from("agency_check_runs")
    .select("check_id, status, result_json, components")
    .eq("check_id", checkId)
    .eq("data_lane", lane)
    .eq("tool_id", "professional_audit")
    .maybeSingle();

  if (error || !row) return NextResponse.json({ ok: false, code: "not_found" }, { status: 404 });

  const state = row.result_json as ProfessionalRunState | null;
  if (!state?.progress) return NextResponse.json({ ok: false, code: "invalid_state" }, { status: 500 });

  const body = (await request.json().catch(() => ({}))) as {
    pagespeedStrategies?: Array<"mobile" | "desktop">;
  };

  const next = nextQueuedModule(state);
  if (!next) {
    const report = buildReportFromState(checkId, state);
    await supabase
      .from("agency_check_runs")
      .update({
        status: "completed",
        completed_at: new Date().toISOString(),
        result_json: { ...state, report },
        cost_micros: Math.round((state.budget?.actualUsd ?? 0) * 1_000_000),
      })
      .eq("check_id", checkId);
    if (state.idempotencyKey) settleProfessionalBudget(state.idempotencyKey, state.budget?.actualUsd ?? 0);
    return NextResponse.json({ ok: true, done: true, report, runState: state });
  }

  state.progress.running = next;
  await supabase.from("agency_check_runs").update({ status: "running", result_json: state }).eq("check_id", checkId);

  const moduleId = next as ProfessionalAuditModuleId;
  const result = await runProfessionalModuleLive(moduleId, state.input, {
    pagespeed: { strategies: body.pagespeedStrategies ?? ["mobile"] },
  });

  state.modules.push(result);
  state.progress.completed.push(next);
  state.progress.running = null;
  if (state.budget) state.budget.actualUsd += result.costUsdActual ?? 0;

  const stillNext = nextQueuedModule(state);
  const report = stillNext ? null : buildReportFromState(checkId, state);
  const payload = stillNext ? state : { ...state, report };

  await supabase
    .from("agency_check_runs")
    .update({
      status: stillNext ? "running" : "completed",
      completed_at: stillNext ? null : new Date().toISOString(),
      result_json: payload,
      cost_micros: Math.round((state.budget?.actualUsd ?? 0) * 1_000_000),
    })
    .eq("check_id", checkId);

  if (!stillNext && state.idempotencyKey) {
    settleProfessionalBudget(state.idempotencyKey, state.budget?.actualUsd ?? 0);
  }

  return NextResponse.json({
    ok: true,
    done: !stillNext,
    module: result,
    runState: state,
    report,
  });
}