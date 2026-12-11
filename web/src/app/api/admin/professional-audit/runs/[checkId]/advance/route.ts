import { NextResponse } from "next/server";
import { assertAdminMutationRequest } from "@/lib/admin/admin-csrf";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";
import { settleProfessionalBudget } from "@/lib/professional-audit/professional-budget";
import { getModuleDefinition } from "@/lib/professional-audit/module-registry";
import { runProfessionalModuleLive } from "@/lib/professional-audit/run-module";
import {
  claimModuleAtomic,
  completeModuleAtomic,
  heartbeatModuleAtomic,
  professionalAuditAtomicRpcAvailable,
  professionalAuditLegacyAdvanceAllowed,
} from "@/lib/professional-audit/run-advance-atomic";
import {
  appendModuleResult,
  claimAdvanceModule,
  loadProfessionalRun,
  persistAdvanceResult,
} from "@/lib/professional-audit/run-advance";
import { buildReportFromState, professionalRunProgress, type ProfessionalRunState } from "@/lib/professional-audit/run-state";
import type { ProfessionalAuditModuleId } from "@/lib/professional-audit/types";

type Ctx = { params: Promise<{ checkId: string }> };

export const maxDuration = 60;

function isPaidModule(moduleId: string): boolean {
  const def = getModuleDefinition(moduleId as ProfessionalAuditModuleId);
  return (def?.phase === "b2" && moduleId === "google_visibility") || moduleId === "ai_visibility";
}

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
    heartbeat?: boolean;
    executionId?: string;
  };

  if (body.heartbeat && body.executionId && professionalAuditAtomicRpcAvailable()) {
  await heartbeatModuleAtomic(checkId, lane, body.executionId);
    return NextResponse.json({ ok: true, heartbeat: true });
  }

  const useAtomic = professionalAuditAtomicRpcAvailable();
  let atomicClaim = useAtomic ? await claimModuleAtomic(checkId, lane) : null;

  if (atomicClaim && !atomicClaim.ok) {
    if (atomicClaim.code === "in_progress") {
      return NextResponse.json({ ok: false, code: "in_progress" }, { status: 409 });
    }
    if (!professionalAuditLegacyAdvanceAllowed()) {
      return NextResponse.json({ ok: false, code: atomicClaim.code }, { status: 503 });
    }
    atomicClaim = null;
  }

  if (atomicClaim?.ok) {
    const claim = atomicClaim;
    if (claim.done) {
      const report = buildReportFromState(checkId, claim.state);
      const payload = { ...claim.state, report };
      await persistAdvanceResult(
        supabase,
        checkId,
        lane,
        payload,
        "completed",
        new Date().toISOString(),
        Math.round((claim.state.budget?.actualUsd ?? 0) * 1_000_000),
      );
      await settleProfessionalBudget(checkId, claim.state.budget?.actualUsd ?? 0);
      return NextResponse.json({
        ok: true,
        done: true,
        report,
        atomic: true,
        progress: professionalRunProgress(claim.state),
      });
    } else if (claim.moduleId && claim.executionId) {
      const moduleId = claim.moduleId;
      const executionId = claim.executionId;
      const paid = isPaidModule(moduleId);
      const result = await runProfessionalModuleLive(moduleId, claim.state.input, {
        checkId,
        pagespeed: { strategies: body.pagespeedStrategies ?? ["mobile", "desktop"] },
      });

      if (paid && (result.status === "failed" || result.status === "partial")) {
        return NextResponse.json({
          ok: false,
          code: "paid_module_unknown_charge",
          message: "No automatic retry for paid module after failure/timeout — reservation held pending review.",
          module: result,
          executionId,
        });
      }

      const completed = await completeModuleAtomic(checkId, lane, executionId, result);
      if (!completed.ok) {
        return NextResponse.json({ ok: false, code: completed.code, atomic: true }, { status: 409 });
      }

      let state = completed.state;
      if (state.budget) {
        state = {
          ...state,
          budget: {
            ...state.budget,
            actualUsd: (state.budget.actualUsd ?? 0) + (result.costUsdActual ?? 0),
          },
        };
      }

      const done = completed.status === "completed";
      const report = done ? buildReportFromState(checkId, state) : null;
      const payload = done && report ? { ...state, report } : state;

      await persistAdvanceResult(
        supabase,
        checkId,
        lane,
        payload,
        completed.status,
        done ? new Date().toISOString() : null,
        Math.round((state.budget?.actualUsd ?? 0) * 1_000_000),
      );

      if (done) await settleProfessionalBudget(checkId, state.budget?.actualUsd ?? 0);

      return NextResponse.json({
        ok: true,
        done,
        module: result,
        report,
        atomic: true,
        suspended: !done && !claim.executionId,
        progress: professionalRunProgress(state),
      });
    }
  }

  if (!atomicClaim?.ok && !professionalAuditLegacyAdvanceAllowed()) {
    return NextResponse.json(
      { ok: false, code: "atomic_unavailable", hint: "Apply B2.3 SQL or set PROFESSIONAL_AUDIT_LEGACY_ADVANCE=1" },
      { status: 503 },
    );
  }

  const claim = await claimAdvanceModule(supabase, checkId, lane);
  if (!claim.ok) {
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
    await settleProfessionalBudget(checkId, state.budget?.actualUsd ?? 0);
    return NextResponse.json({
      ok: true,
      done: true,
      report,
      legacy: true,
      progress: professionalRunProgress(state),
    });
  }

  const moduleId = claim.moduleId;
  const fresh = await loadProfessionalRun(supabase, checkId, lane);
  if (fresh && fresh.state.modules.some((m) => m.moduleId === moduleId)) {
    state = appendModuleResult(fresh.state, moduleId, fresh.state.modules.find((m) => m.moduleId === moduleId)!);
  } else {
    const result = await runProfessionalModuleLive(moduleId, state.input, {
      checkId,
      pagespeed: { strategies: body.pagespeedStrategies ?? ["mobile", "desktop"] },
    });
    state = appendModuleResult(state, moduleId, result);
  }

  const stillNext = state.progress.queue.some(
    (id) => !state.progress.completed.includes(id) && !state.modules.some((m) => m.moduleId === id),
  );
  const done = !stillNext;
  const report = done ? buildReportFromState(checkId, state) : null;
  if (done) state.finishedAt = new Date().toISOString();
  const payload = done && report ? { ...state, report } : state;

  await persistAdvanceResult(
    supabase,
    checkId,
    lane,
    payload,
    done ? "completed" : "running",
    done ? state.finishedAt ?? new Date().toISOString() : null,
    Math.round((state.budget?.actualUsd ?? 0) * 1_000_000),
  );

  if (done) await settleProfessionalBudget(checkId, state.budget?.actualUsd ?? 0);

  return NextResponse.json({
    ok: true,
    done,
    module: state.modules.find((m) => m.moduleId === moduleId),
    report,
    legacy: true,
    note: "Legacy advance — set PROFESSIONAL_AUDIT_ATOMIC_RPC after applying B2.3 SQL",
    progress: professionalRunProgress(state),
  });
}