import { NextResponse } from "next/server";
import type { DailyUsage } from "./daily-quota";
import { tryConsumeGlobalScanSlot } from "./global-daily-cap";
import { isPublicWave2ScanDisabled } from "./kill-switch";
import { runScanDeduped } from "./scan-inflight";
import { readScanCache, writeScanCache } from "./scan-cache";
import { normalizePageSpeedTargetUrl } from "@/lib/pagespeed/validate-url";

export type Wave2QuotaApi = {
  readUsage: (request: Request) => Promise<DailyUsage | null>;
  consume: (request: Request) => Promise<DailyUsage | null>;
};

type Options<T> = {
  toolId: "tracking_tags" | "lead_readiness";
  quota: Wave2QuotaApi;
  cachePrefix: string;
  runScan: (rawUrl: string) => Promise<T>;
  sanitizeReport?: (report: T) => T;
};

export async function handleWave2ScanPost<T extends { ok: boolean }>(
  request: Request,
  options: Options<T>,
): Promise<NextResponse> {
  if (isPublicWave2ScanDisabled()) {
    return NextResponse.json({ ok: false, message: "maintenance" }, { status: 503 });
  }

  const usagePreview = await options.quota.readUsage(request);
  if (!usagePreview) {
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

  const cacheKey = `${options.cachePrefix}:${normalized}`;
  const cached = readScanCache<T>(cacheKey);
  if (cached) {
    const report = options.sanitizeReport ? options.sanitizeReport(cached) : cached;
    return NextResponse.json({
      ok: report.ok,
      report,
      cached: true,
      limit: usagePreview.limit,
      remaining: usagePreview.remaining,
    });
  }

  type ScanPayload = { report: T; consumed: DailyUsage } | { error: string; status: number; limit?: number };

  const outcome = await runScanDeduped<ScanPayload>(cacheKey, async () => {
    const usage = await options.quota.readUsage(request);
    if (!usage || usage.remaining <= 0) {
      return { error: "daily_limit", status: 429, limit: usage?.limit ?? usagePreview.limit };
    }
    if (!tryConsumeGlobalScanSlot(options.toolId)) {
      return { error: "capacity_limit", status: 503 };
    }
    const consumed = await options.quota.consume(request);
    if (!consumed) {
      return { error: "service_unavailable", status: 503 };
    }
    const report = await options.runScan(body.url || "");
    const safe = options.sanitizeReport ? options.sanitizeReport(report) : report;
    if (safe.ok) writeScanCache(cacheKey, safe);
    return { report: safe, consumed };
  });

  if ("error" in outcome) {
    const bodyJson: Record<string, unknown> = { ok: false, message: outcome.error };
    if (outcome.error === "daily_limit") {
      bodyJson.limit = outcome.limit;
      bodyJson.remaining = 0;
    }
    return NextResponse.json(bodyJson, { status: outcome.status });
  }

  return NextResponse.json({
    ok: outcome.report.ok,
    report: outcome.report,
    cached: false,
    limit: outcome.consumed.limit,
    remaining: outcome.consumed.remaining,
  });
}