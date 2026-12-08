import { NextResponse } from "next/server";
import { createDailyQuota } from "@/lib/public-scan/daily-quota";
import { WAVE2_SCAN_LIMITS } from "@/lib/public-scan/limits";
import { readScanCache, writeScanCache } from "@/lib/public-scan/scan-cache";
import { normalizePageSpeedTargetUrl } from "@/lib/pagespeed/validate-url";
import { runLeadReadinessScan } from "@/lib/lead-readiness/run-scan";

export const maxDuration = 60;
export const runtime = "nodejs";

const quota = createDailyQuota({
  cookieName: "adwrks_lead_readiness_day",
  limit: WAVE2_SCAN_LIMITS.leadReadinessDailyLimit,
  cookieMaxAgeSec: WAVE2_SCAN_LIMITS.visitorCookieMaxAgeSec,
  logLabel: "lead-readiness",
});

export async function GET(request: Request) {
  const usage = await quota.readUsage(request);
  if (!usage) {
    return NextResponse.json({ ok: false, message: "service_unavailable" }, { status: 503 });
  }
  return NextResponse.json({ ok: true, ...usage });
}

export async function POST(request: Request) {
  const usage = await quota.readUsage(request);
  if (!usage) {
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

  const cacheKey = `lead-readiness:${normalized}`;
  const cached = readScanCache<Awaited<ReturnType<typeof runLeadReadinessScan>>>(cacheKey);
  if (cached) {
    return NextResponse.json({
      ok: cached.ok,
      report: cached,
      cached: true,
      limit: usage.limit,
      remaining: usage.remaining,
    });
  }

  if (usage.remaining <= 0) {
    return NextResponse.json(
      { ok: false, message: "daily_limit", limit: usage.limit, remaining: 0 },
      { status: 429 },
    );
  }

  const consumed = await quota.consume(request);
  if (!consumed) {
    return NextResponse.json({ ok: false, message: "service_unavailable" }, { status: 503 });
  }

  const report = await runLeadReadinessScan(body.url || "");
  if (report.ok) writeScanCache(cacheKey, report);

  return NextResponse.json({
    ok: report.ok,
    report,
    cached: false,
    limit: consumed.limit,
    remaining: consumed.remaining,
  });
}