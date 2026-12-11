import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import {
  buildExecutiveSummaryBlocks,
  formatExecutiveSummaryParagraph,
} from "./executive-summary";
import type { ProfessionalAuditInput, ProfessionalAuditReport, ProfessionalModuleResult } from "./types";

export type ProfessionalRunState = {
  schemaVersion: "b2.1";
  budgetLane: "professional";
  dataLane: "prod" | "preview";
  input: ProfessionalAuditInput;
  progress: {
    queue: string[];
    completed: string[];
    running: string | null;
    advanceToken?: string;
    advanceLockUntil?: string;
  };
  stateRevision?: number;
  startedAt?: string;
  finishedAt?: string;
  modules: ProfessionalModuleResult[];
  idempotencyKey?: string;
  budget?: {
    estimateUsd: number;
    reservedUsd: number;
    actualUsd: number;
  };
};

export function initialRunState(input: ProfessionalAuditInput, idempotencyKey: string): ProfessionalRunState {
  return {
    schemaVersion: "b2.1",
    budgetLane: "professional",
    dataLane: getAgencyDataLane(),
    input,
    progress: {
      queue: [...input.moduleIds],
      completed: [],
      running: null,
    },
    modules: [],
    idempotencyKey,
    budget: { estimateUsd: 0, reservedUsd: 0, actualUsd: 0 },
    stateRevision: 0,
    startedAt: new Date().toISOString(),
  };
}

export function nextQueuedModule(state: ProfessionalRunState): string | null {
  return state.progress.queue.find((id) => !state.progress.completed.includes(id)) ?? null;
}

export function professionalRunProgress(state: ProfessionalRunState) {
  const total = state.progress.queue.length;
  const completedCount = state.progress.completed.length;
  return {
    total,
    completedCount,
    queue: state.progress.queue,
    completedIds: state.progress.completed,
    running: state.progress.running,
  };
}

export function buildReportFromState(checkId: string, state: ProfessionalRunState): ProfessionalAuditReport {
  const statuses = state.modules.map((m) => m.status);
  let overallStatus: ProfessionalAuditReport["overallStatus"] = "partial";
  if (statuses.length && statuses.every((s) => s === "completed")) overallStatus = "completed";
  else if (statuses.length && statuses.every((s) => s === "failed" || s === "skipped" || s === "blocked_by_budget"))
    overallStatus = "failed";

  const liveAny = state.modules.some((m) => m.dataSourceLabel === "live");
  const summaryBlocks = buildExecutiveSummaryBlocks(state.modules);
  const execText = formatExecutiveSummaryParagraph(summaryBlocks);
  return {
    schemaVersion: "b2.1",
    checkId,
    input: state.input,
    overallStatus,
    modules: state.modules,
    executiveSummary: liveAny ? execText : `בדיקה מקצועית — ללא נתוני אמת.\n\n${execText}`,
    findings: [
      ...summaryBlocks.needsAction,
      ...summaryBlocks.needsReview,
    ].slice(0, 10),
    recommendations: summaryBlocks.recommendations,
    costEstimateUsd: state.budget?.estimateUsd ?? 0,
    costActualUsd: state.budget?.actualUsd ?? 0,
    isMockData: !liveAny,
  };
}