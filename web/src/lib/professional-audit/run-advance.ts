import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProfessionalAuditModuleId, ProfessionalModuleResult } from "./types";
import type { ProfessionalRunState } from "./run-state";
import { nextQueuedModule } from "./run-state";

const LOCK_TTL_MS = 90_000;

export type AdvanceClaim =
  | { ok: true; state: ProfessionalRunState; moduleId: ProfessionalAuditModuleId | null; recovered?: boolean }
  | { ok: false; code: "in_progress" | "not_found" | "invalid_state"; state?: ProfessionalRunState };

function staleLock(state: ProfessionalRunState): boolean {
  const until = state.progress.advanceLockUntil;
  if (!until) return true;
  return Date.now() > Date.parse(until);
}

function moduleResultExists(state: ProfessionalRunState, moduleId: string): boolean {
  return state.modules.some((m) => m.moduleId === moduleId);
}

export function repairRunState(state: ProfessionalRunState): { state: ProfessionalRunState; recovered: boolean } {
  let recovered = false;
  const running = state.progress.running;
  if (running && moduleResultExists(state, running)) {
    if (!state.progress.completed.includes(running)) {
      state.progress.completed.push(running);
    }
    state.progress.running = null;
    state.progress.advanceLockUntil = undefined;
    state.progress.advanceToken = undefined;
    recovered = true;
  }
  if (state.progress.running && staleLock(state)) {
    state.progress.running = null;
    state.progress.advanceLockUntil = undefined;
    state.progress.advanceToken = undefined;
    recovered = true;
  }
  return { state, recovered };
}

export async function loadProfessionalRun(
  supabase: SupabaseClient,
  checkId: string,
  dataLane: string,
): Promise<{ state: ProfessionalRunState } | null> {
  const { data: row, error } = await supabase
    .from("agency_check_runs")
    .select("result_json")
    .eq("check_id", checkId)
    .eq("data_lane", dataLane)
    .eq("tool_id", "professional_audit")
    .maybeSingle();
  if (error || !row?.result_json) return null;
  return { state: row.result_json as ProfessionalRunState };
}

export async function claimAdvanceModule(
  supabase: SupabaseClient,
  checkId: string,
  dataLane: string,
): Promise<AdvanceClaim> {
  const loaded = await loadProfessionalRun(supabase, checkId, dataLane);
  if (!loaded) return { ok: false, code: "not_found" };

  let state = loaded.state;
  const repaired = repairRunState(state);
  state = repaired.state;

  if (state.progress.running && !staleLock(state)) {
    return { ok: false, code: "in_progress", state };
  }

  let next = nextQueuedModule(state);
  while (next && moduleResultExists(state, next)) {
    if (!state.progress.completed.includes(next)) state.progress.completed.push(next);
    next = nextQueuedModule(state);
  }

  if (!next) {
    return { ok: true, state, moduleId: null, recovered: repaired.recovered };
  }

  const token = crypto.randomUUID();
  state.progress.running = next;
  state.progress.advanceToken = token;
  state.progress.advanceLockUntil = new Date(Date.now() + LOCK_TTL_MS).toISOString();
  state.stateRevision = (state.stateRevision ?? 0) + 1;

  await supabase
    .from("agency_check_runs")
    .update({ status: "running", result_json: state })
    .eq("check_id", checkId)
    .eq("data_lane", dataLane);

  const after = await loadProfessionalRun(supabase, checkId, dataLane);
  const latest = after?.state;
  if (!latest?.progress.advanceToken || latest.progress.advanceToken !== token) {
    return { ok: false, code: "in_progress", state: latest ?? state };
  }

  return {
    ok: true,
    state: latest,
    moduleId: next as ProfessionalAuditModuleId,
    recovered: repaired.recovered,
  };
}

export async function persistAdvanceResult(
  supabase: SupabaseClient,
  checkId: string,
  dataLane: string,
  resultJson: unknown,
  status: string,
  completedAt: string | null,
  costMicros: number,
): Promise<boolean> {
  const { error } = await supabase
    .from("agency_check_runs")
    .update({
      status,
      completed_at: completedAt,
      result_json: resultJson,
      cost_micros: costMicros,
    })
    .eq("check_id", checkId)
    .eq("data_lane", dataLane);
  return !error;
}

export function appendModuleResult(
  state: ProfessionalRunState,
  moduleId: string,
  result: ProfessionalModuleResult,
): ProfessionalRunState {
  if (!moduleResultExists(state, moduleId)) {
    state.modules.push(result);
  }
  if (!state.progress.completed.includes(moduleId)) {
    state.progress.completed.push(moduleId);
  }
  state.progress.running = null;
  state.progress.advanceLockUntil = undefined;
  state.progress.advanceToken = undefined;
  state.stateRevision = (state.stateRevision ?? 0) + 1;
  if (state.budget) state.budget.actualUsd += result.costUsdActual ?? 0;
  return state;
}