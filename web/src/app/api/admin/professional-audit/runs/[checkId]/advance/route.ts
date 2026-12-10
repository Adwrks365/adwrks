import { NextResponse } from "next/server";
import { assertAdminMutationRequest } from "@/lib/admin/admin-csrf";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";
import { settleProfessionalBudget } from "@/lib/professional-audit/professional-budget";
import { runProfessionalModuleLive } from "@/lib/professional-audit/run-module";
import {
  appendModuleResult,
  claimAdvanceModule,
  loadProfessionalRun,
  persistAdvanceResult,
  repairRunState,
} from "@/lib/professional-audit/run-advance";
import {
  buildReportFromState,
  nextQueuedModule,
  type ProfessionalRunState,
} from "@/lib/professional-audit/run-state";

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

  const body = (await request.json().catch(() => ({}))) as {
    pagespeedStrategies?: Array<"mobile" | "desktop">;
    recoverStale?: boolean;
  };

  const claim = await claimAdvanceModule(supabase, checkId, lane);
  if (!claim.ok) {
    if (body.recoverStale && claim.state) {
      const repaired = repairRunState(claim.state);
      await persistAdvanceResult(
        supabase,
        checkId,
        lane,
        repaired.state,
        claim.state.progress.running ? "running" : "pending",
        null,
        Math.round((repaired.state.budget?.actualUsd ?? 0) * 1_000_000),
      );
      return NextResponse.json({ ok: false, code: claim.code, recovered: true });
    }
    return NextResponse.json({ ok: false, code: claim.code }, { status: claim.code === "in_progress" ? 409 : 404 });
  }

  let state = claim.state;

  if (!claim.moduleId) {
    const report = buildReportFromState(checkId, state);
    state.finishedAt = new Date().toISOString();
    const payload = { ...state, report };
    await persistAdvanceResult(
      supabase,
      checkId,
      lane,
      payload,
      "completed",
      state.finishedAt,
      Math.round((state.budget?.actualUsd ?? 0) * 1_000_000),
    );
    if (state.idempotencyKey) await settleProfessionalBudget(checkId, state.budget?.actualUsd ?? 0);
    return NextResponse.json({ ok: true, done: true, report, runState: state, recovered: claim.recovered });
  }

  const moduleId = claim.moduleId;
  const fresh = await loadProfessionalRun(supabase, checkId, lane);
  if (fresh && fresh.state.modules.some((m) => m.moduleId === moduleId)) {
    state = appendModuleResult(fresh.state, moduleId, fresh.state.modules.find((m) => m.moduleId === moduleId)!);
  } else {
    const result = await runProfessionalModuleLive(moduleId, state.input, {
      pagespeed: { strategies: body.pagespeedStrategies ?? ["mobile"] },
    });
    state = appendModuleResult(state, moduleId, result);
  }

  const stillNext = nextQueuedModule(state);
  const report = stillNext ? null : buildReportFromState(checkId, state);
  const done = !stillNext;
  if (done) state.finishedAt = new Date().toISOString();
  const payload = done ? { ...state, report } : state;

  await persistAdvanceResult(
    supabase,
    checkId,
    lane,
    payload,
    done ? "completed" : "running",
    done ? state.finishedAt ?? new Date().toISOString() : null,
    Math.round((state.budget?.actualUsd ?? 0) * 1_000_000),
  );

  if (done && state.idempotencyKey) {
    await settleProfessionalBudget(checkId, state.budget?.actualUsd ?? 0);
  }

  const moduleOut = state.modules.find((m) => m.moduleId === moduleId);

  return NextResponse.json({
    ok: true,
    done,
    module: moduleOut,
    runState: state,
    report,
    recovered: claim.recovered,
  });
}