import { createHash, randomUUID } from "node:crypto";
import {
  publicScanCacheTtlSeconds,
  publicScanCombinedDailyLimit,
  publicScanEngineRevision,
  publicScanErrorCacheTtlSeconds,
  publicScanInflightTtlSeconds,
  publicScanPayloadMaxBytes,
  publicScanToolDailyLimit,
  publicScanVisitorDailyLimit,
  publicScanQuotaLane,
  type PublicScanToolId,
} from "./public-scan-config";
import { publicScanStoreBackend, type PublicScanStoreBackend } from "./public-scan-store";
import { publicScanVisitorKey } from "./public-scan-visitor-key";
import * as memory from "./public-scan-memory";

export type PublicScanQuotaView = {
  ok: true;
  limit: number;
  remaining: number;
  used: number;
  visitorRemaining: number;
  toolRemaining: number;
  combinedRemaining: number;
};

export type BeginScanResult =
  | { ok: true; fromCache: true; cached: unknown; charged: false }
  | {
      ok: true;
      fromCache: false;
      charged: true;
      scanId: string;
      visitorRemaining: number;
      toolRemaining: number;
      combinedRemaining: number;
    }
  | {
      ok: false;
      reason:
        | "visitor_cap"
        | "tool_cap"
        | "combined_cap"
        | "in_flight"
        | "shared_quota_unavailable"
        | "invalid_request"
        | "invalid_visitor";
    };

function dayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

async function supabaseRpc(name: string, body: unknown): Promise<Record<string, unknown> | null> {
  const config = supabaseConfig();
  if (!config) return null;
  try {
    const res = await fetch(`${config.url}/rest/v1/rpc/${name}`, {
      method: "POST",
      cache: "no-store",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function publicScanCacheKey(toolId: PublicScanToolId, normalizedUrl: string): string {
  return createHash("sha256")
    .update(`${publicScanQuotaLane()}:${toolId}:${publicScanEngineRevision(toolId)}:${normalizedUrl}`)
    .digest("hex");
}

function limits() {
  return {
    visitor: publicScanVisitorDailyLimit(),
    tool: publicScanToolDailyLimit(),
    combined: publicScanCombinedDailyLimit(),
    cacheTtl: publicScanCacheTtlSeconds(),
    errorTtl: publicScanErrorCacheTtlSeconds(),
    inflightTtl: publicScanInflightTtlSeconds(),
  };
}

function backend(): PublicScanStoreBackend {
  return publicScanStoreBackend();
}

export async function readPublicScanQuota(
  request: Request,
  toolId: PublicScanToolId,
): Promise<PublicScanQuotaView | null> {
  const visitorKey = publicScanVisitorKey(request);
  if (!visitorKey) return null;
  const lim = limits();
  const store = backend();
  if (store === "off") return null;

  if (store === "memory") {
    return memory.readQuota(dayKey(), visitorKey, toolId, lim.visitor, lim.tool, lim.combined);
  }

  const json = await supabaseRpc("public_scan_read_quota", {
    p_lane: publicScanQuotaLane(),
    p_day: dayKey(),
    p_visitor_key: visitorKey,
    p_tool_id: toolId,
    p_visitor_limit: lim.visitor,
    p_tool_limit: lim.tool,
    p_combined_limit: lim.combined,
  });
  if (!json?.ok) return null;
  const visitorRemaining = Number(json.visitor_remaining ?? 0);
  return {
    ok: true,
    limit: lim.visitor,
    remaining: visitorRemaining,
    used: lim.visitor - visitorRemaining,
    visitorRemaining,
    toolRemaining: Number(json.tool_remaining ?? 0),
    combinedRemaining: Number(json.combined_remaining ?? 0),
  };
}

export async function beginPublicScan<T>(
  request: Request,
  toolId: PublicScanToolId,
  cacheKey: string,
): Promise<BeginScanResult> {
  const visitorKey = publicScanVisitorKey(request);
  if (!visitorKey) return { ok: false, reason: "invalid_visitor" };
  const lim = limits();
  const store = backend();
  if (store === "off") return { ok: false, reason: "shared_quota_unavailable" };

  const scanId = randomUUID();
  if (store === "memory") {
    return memory.beginScan(dayKey(), visitorKey, toolId, cacheKey, scanId, lim);
  }

  const json = await supabaseRpc("public_scan_begin_scan", {
    p_lane: publicScanQuotaLane(),
    p_day: dayKey(),
    p_visitor_key: visitorKey,
    p_tool_id: toolId,
    p_cache_key: cacheKey,
    p_scan_id: scanId,
    p_visitor_limit: lim.visitor,
    p_tool_limit: lim.tool,
    p_combined_limit: lim.combined,
    p_cache_ttl_seconds: lim.cacheTtl,
    p_inflight_ttl_seconds: lim.inflightTtl,
  });
  if (!json) return { ok: false, reason: "shared_quota_unavailable" };
  if (!json.ok) {
    const reason = String(json.reason ?? "shared_quota_unavailable");
    if (reason === "visitor_cap" || reason === "tool_cap" || reason === "combined_cap" || reason === "in_flight") {
      return { ok: false, reason };
    }
    return { ok: false, reason: "shared_quota_unavailable" };
  }
  if (json.from_cache === true) {
    return { ok: true, fromCache: true, cached: json.cached, charged: false };
  }
  return {
    ok: true,
    fromCache: false,
    charged: true,
    scanId,
    visitorRemaining: Number(json.visitor_remaining ?? 0),
    toolRemaining: Number(json.tool_remaining ?? 0),
    combinedRemaining: Number(json.combined_remaining ?? 0),
  };
}

export function sanitizeScanPayload(payload: unknown): unknown {
  const max = publicScanPayloadMaxBytes();
  const text = JSON.stringify(payload);
  if (text.length <= max) return payload;
  return { ok: false, reason: "payload_too_large" };
}

export async function finishPublicScan(
  cacheKey: string,
  scanId: string,
  payload: unknown,
  outcome: "ok" | "ok_partial" | "error",
): Promise<boolean> {
  const lim = limits();
  const store = backend();
  if (store === "off") return false;
  const safe = sanitizeScanPayload(payload);

  if (store === "memory") {
    return memory.finishScan(cacheKey, scanId, safe, outcome, lim);
  }

  const json = await supabaseRpc("public_scan_finish_scan", {
    p_lane: publicScanQuotaLane(),
    p_cache_key: cacheKey,
    p_scan_id: scanId,
    p_payload: safe,
    p_outcome: outcome,
    p_cache_ttl_seconds: lim.cacheTtl,
    p_error_ttl_seconds: outcome === "error" ? lim.errorTtl : 0,
  });
  return json?.ok === true;
}

export async function abortPublicScan(cacheKey: string, scanId: string): Promise<void> {
  const store = backend();
  if (store === "memory") {
    memory.abortScan(cacheKey, scanId);
    return;
  }
  await supabaseRpc("public_scan_abort_scan", {
    p_lane: publicScanQuotaLane(),
    p_cache_key: cacheKey,
    p_scan_id: scanId,
  });
}