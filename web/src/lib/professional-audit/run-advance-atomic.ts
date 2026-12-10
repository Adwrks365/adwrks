import { professionalAuditMockMode } from "./budget-config";
import type { ProfessionalAuditModuleId, ProfessionalModuleResult } from "./types";
import type { ProfessionalRunState } from "./run-state";

function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

async function rpc(name: string, body: Record<string, unknown>): Promise<{ ok: boolean; json: Record<string, unknown> }> {
  const config = supabaseConfig();
  if (!config) return { ok: false, json: { reason: "supabase_not_configured" } };
  const res = await fetch(`${config.url}/rest/v1/rpc/${name}`, {
    method: "POST",
    cache: "no-store",
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12_000),
  });
  let json: Record<string, unknown> = {};
  try {
    json = (await res.json()) as Record<string, unknown>;
  } catch {
    json = { reason: "rpc_parse_error" };
  }
  if (!res.ok) {
    return { ok: false, json: { reason: "rpc_http_error", status: res.status, ...json } };
  }
  return { ok: true, json };
}

export function professionalAuditAtomicRpcAvailable(): boolean {
  if (professionalAuditMockMode()) return false;
  if (process.env.PROFESSIONAL_AUDIT_ATOMIC_RPC?.trim().toLowerCase() === "0") return false;
  return Boolean(supabaseConfig());
}

export function professionalAuditLegacyAdvanceAllowed(): boolean {
  return process.env.PROFESSIONAL_AUDIT_LEGACY_ADVANCE?.trim().toLowerCase() === "1";
}

export async function lookupProfessionalAuditIdempotency(
  idempotencyKey: string,
  dataLane: string,
): Promise<{ duplicate: boolean; checkId?: string }> {
  if (!professionalAuditAtomicRpcAvailable()) return { duplicate: false };
  const { ok, json } = await rpc("professional_audit_lookup_idempotency", {
    p_idempotency_key: idempotencyKey,
    p_data_lane: dataLane,
  });
  if (!ok || json.ok === false) return { duplicate: false };
  if (json.duplicate) return { duplicate: true, checkId: String(json.check_id) };
  return { duplicate: false };
}

export async function registerProfessionalAuditIdempotency(
  idempotencyKey: string,
  dataLane: string,
  checkId: string,
): Promise<{ ok: true; checkId: string; duplicate: boolean } | { ok: false; code: string }> {
  if (!professionalAuditAtomicRpcAvailable()) {
    return { ok: true, checkId, duplicate: false };
  }
  const { ok, json } = await rpc("professional_audit_register_run", {
    p_idempotency_key: idempotencyKey,
    p_data_lane: dataLane,
    p_check_id: checkId,
  });
  if (!ok) return { ok: false, code: "idempotency_rpc_failed" };
  if (json.ok === false) return { ok: false, code: String(json.reason ?? "idempotency_failed") };
  return {
    ok: true,
    checkId: String(json.check_id ?? checkId),
    duplicate: Boolean(json.duplicate),
  };
}

export type AtomicClaim =
  | {
      ok: true;
      done: boolean;
      moduleId: ProfessionalAuditModuleId | null;
      executionId: string | null;
      state: ProfessionalRunState;
    }
  | { ok: false; code: string };

export async function claimModuleAtomic(checkId: string, dataLane: string): Promise<AtomicClaim> {
  const { ok, json } = await rpc("professional_audit_claim_module", {
    p_check_id: checkId,
    p_data_lane: dataLane,
    p_lease_seconds: 90,
  });
  if (!ok) return { ok: false, code: "claim_rpc_failed" };
  if (json.ok === false) {
    return { ok: false, code: String(json.reason ?? "claim_failed") };
  }
  const state = json.state as ProfessionalRunState;
  if (json.done === true) {
    return { ok: true, done: true, moduleId: null, executionId: null, state };
  }
  return {
    ok: true,
    done: false,
    moduleId: (json.module_id as ProfessionalAuditModuleId) ?? null,
    executionId: json.execution_id ? String(json.execution_id) : null,
    state,
  };
}

export async function completeModuleAtomic(
  checkId: string,
  dataLane: string,
  executionId: string,
  result: ProfessionalModuleResult,
): Promise<{ ok: true; state: ProfessionalRunState; status: string } | { ok: false; code: string }> {
  const { ok, json } = await rpc("professional_audit_complete_module", {
    p_check_id: checkId,
    p_data_lane: dataLane,
    p_execution_id: executionId,
    p_module_result: result,
  });
  if (!ok) return { ok: false, code: "complete_rpc_failed" };
  if (json.ok === false) return { ok: false, code: String(json.reason ?? "complete_failed") };
  return {
    ok: true,
    state: json.state as ProfessionalRunState,
    status: String(json.status ?? "running"),
  };
}

export async function heartbeatModuleAtomic(
  checkId: string,
  dataLane: string,
  executionId: string,
): Promise<boolean> {
  const { ok, json } = await rpc("professional_audit_heartbeat", {
    p_check_id: checkId,
    p_data_lane: dataLane,
    p_execution_id: executionId,
    p_extend_seconds: 45,
  });
  return ok && json.ok !== false;
}

export async function cancelRemainingModules(checkId: string, dataLane: string): Promise<boolean> {
  const { ok, json } = await rpc("professional_audit_cancel_remaining", {
    p_check_id: checkId,
    p_data_lane: dataLane,
  });
  return ok && json.ok !== false;
}