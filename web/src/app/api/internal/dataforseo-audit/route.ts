import { NextResponse } from "next/server";
import { authorizeDataForSeoAuditRequest } from "@/lib/search-visibility/dataforseo-audit-auth";
import {
  DATAFORSEO_AUDIT_BUDGET_USD,
  auditIsraelLocationsFromApi,
  runSovSpaScenario,
  SOV_SPA_SCENARIOS,
} from "@/lib/search-visibility/dataforseo-audit-run";

export const runtime = "nodejs";
export const maxDuration = 300;

type AuditBody = { step?: "locations" | "scenario"; scenarioId?: string; spentUsd?: number };

/** Temporary preview-only audit runner — remove after PR #52 experiment. */
export async function POST(request: Request) {
  if (!authorizeDataForSeoAuditRequest(request)) {
    return NextResponse.json({ ok: false, message: "unauthorized" }, { status: 401 });
  }

  let body: AuditBody = {};
  try {
    body = (await request.json()) as AuditBody;
  } catch {
    body = {};
  }

  const step = body.step ?? "locations";

  try {
    if (step === "locations") {
      const locations = await auditIsraelLocationsFromApi();
      return NextResponse.json({
        ok: true,
        step: "locations",
        locations,
        scenarioIds: SOV_SPA_SCENARIOS.map((s) => s.id),
        budgetUsdMax: DATAFORSEO_AUDIT_BUDGET_USD,
      });
    }

    if (step === "scenario") {
      const scenarioId = body.scenarioId?.trim();
      if (!scenarioId) {
        return NextResponse.json({ ok: false, message: "missing_scenario_id" }, { status: 400 });
      }
      const spentBefore = typeof body.spentUsd === "number" ? body.spentUsd : 0;
      if (spentBefore >= DATAFORSEO_AUDIT_BUDGET_USD) {
        return NextResponse.json({ ok: false, message: "budget_exceeded" }, { status: 429 });
      }
      const { row, costUsd } = await runSovSpaScenario(scenarioId);
      const spentUsd = spentBefore + costUsd;
      if (spentUsd > DATAFORSEO_AUDIT_BUDGET_USD) {
        return NextResponse.json({
          ok: false,
          message: "budget_exceeded_after_task",
          scenarioId,
          costUsd,
          spentUsd,
        }, { status: 429 });
      }
      return NextResponse.json({
        ok: true,
        step: "scenario",
        scenarioId,
        comparisonRow: row,
        costUsd,
        spentUsd,
        budgetUsdMax: DATAFORSEO_AUDIT_BUDGET_USD,
      });
    }

    return NextResponse.json({ ok: false, message: "invalid_step" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "audit_failed";
    if (message === "missing_dataforseo_credentials") {
      return NextResponse.json({ ok: false, message }, { status: 503 });
    }
    if (message === "unknown_scenario") {
      return NextResponse.json({ ok: false, message }, { status: 400 });
    }
    return NextResponse.json({ ok: false, message: "audit_failed" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: false, message: "method_not_allowed" }, { status: 405 });
}