import { NextResponse } from "next/server";
import { normalizePageSpeedTargetUrl, isVercelProductionDeploy } from "@/lib/pagespeed/validate-url";
import { isPublicWave2ScanDisabled } from "./kill-switch";
import { runScanDeduped } from "./scan-inflight";
import {
  abortPublicScan,
  beginPublicScan,
  finishPublicScan,
  publicScanCacheKey,
  readPublicScanQuota,
} from "./public-scan-quota";
import type { PublicScanToolId } from "./public-scan-config";
import { publicScanQuotaRequired, publicScanStoreBackend } from "./public-scan-store";

type Options<T> = {
  toolId: PublicScanToolId;
  runScan: (rawUrl: string) => Promise<T>;
  sanitizeReport?: (report: T) => T;
};

function gateMessage(reason: string): string {
  const map: Record<string, string> = {
    visitor_cap: "daily_limit",
    tool_cap: "tool_daily_limit",
    combined_cap: "shared_daily_limit",
    in_flight: "scan_in_progress",
    shared_quota_unavailable: "service_unavailable",
    invalid_visitor: "service_unavailable",
  };
  return map[reason] ?? "service_unavailable";
}

function gateStatus(reason: string): number {
  if (reason === "visitor_cap" || reason === "tool_cap" || reason === "combined_cap") return 429;
  if (reason === "in_flight") return 503;
  return 503;
}

export async function handleWave2ScanPost<T extends { ok: boolean }>(
  request: Request,
  options: Options<T>,
): Promise<NextResponse> {
  if (isPublicWave2ScanDisabled(options.toolId)) {
    return NextResponse.json({ ok: false, message: "maintenance" }, { status: 503 });
  }

  if (publicScanQuotaRequired()) {
    return NextResponse.json({ ok: false, message: "shared_quota_not_configured" }, { status: 503 });
  }

  const store = publicScanStoreBackend();
  if (store === "off" && isVercelProductionDeploy()) {
    return NextResponse.json({ ok: false, message: "service_unavailable" }, { status: 503 });
  }

  let body: { url?: string };
  try {
    body = (await request.json()) as { url?: string };
  } catch {
    return NextResponse.json({ ok: false, message: "invalid_body" }, { status: 400 });
  }

  const normalized = normalizePageSpeedTargetUrl((body.url || "").trim());
  if (!normalized) {
    return NextResponse.json({ ok: false, message: "invalid_url" }, { status: 400 });
  }

  const cacheKey = publicScanCacheKey(options.toolId, normalized);
  const quotaPreview = await readPublicScanQuota(request, options.toolId);

  const gate = await beginPublicScan(request, options.toolId, cacheKey);
  if (!gate.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: gateMessage(gate.reason),
        store,
        remaining: quotaPreview?.remaining ?? 0,
        limit: quotaPreview?.limit,
      },
      { status: gateStatus(gate.reason) },
    );
  }

  if (gate.fromCache) {
    const report = gate.cached as T;
    return NextResponse.json({
      ok: (report as { ok?: boolean }).ok !== false,
      report,
      cached: true,
      limit: quotaPreview?.limit,
      remaining: quotaPreview?.remaining,
    });
  }

  const scanId = gate.scanId;

  try {
    const report = await runScanDeduped(`${cacheKey}:${scanId}`, () => options.runScan(body.url || ""));
    const safe = options.sanitizeReport ? options.sanitizeReport(report) : report;
    const outcome = safe.ok ? "ok" : "error";
    await finishPublicScan(cacheKey, scanId, safe, outcome);

    return NextResponse.json({
      ok: safe.ok,
      report: safe,
      cached: false,
      limit: quotaPreview?.limit,
      remaining: gate.visitorRemaining,
      quota: {
        toolRemaining: gate.toolRemaining,
        combinedRemaining: gate.combinedRemaining,
      },
    });
  } catch {
    await abortPublicScan(cacheKey, scanId);
    return NextResponse.json({ ok: false, message: "scan_failed" }, { status: 500 });
  }
}

export async function handleWave2ScanGet(request: Request, toolId: PublicScanToolId): Promise<NextResponse> {
  if (publicScanQuotaRequired()) {
    return NextResponse.json({ ok: false, message: "shared_quota_not_configured" }, { status: 503 });
  }
  const usage = await readPublicScanQuota(request, toolId);
  if (!usage) {
    return NextResponse.json({ ok: false, message: "service_unavailable" }, { status: 503 });
  }
  return NextResponse.json({
    ok: true,
    limit: usage.limit,
    remaining: usage.remaining,
    used: usage.used,
    toolRemaining: usage.toolRemaining,
    combinedRemaining: usage.combinedRemaining,
    scans: "POST only",
    store: publicScanStoreBackend(),
  });
}