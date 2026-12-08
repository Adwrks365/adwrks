import { NextResponse } from "next/server";
import { createDailyQuota } from "@/lib/public-scan/daily-quota";
import { handleWave2ScanPost } from "@/lib/public-scan/handle-wave2-post";
import { WAVE2_SCAN_LIMITS } from "@/lib/public-scan/limits";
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
  return NextResponse.json({ ok: true, ...usage, scans: "POST only" });
}

export async function POST(request: Request) {
  return handleWave2ScanPost(request, {
    toolId: "lead_readiness",
    quota,
    cachePrefix: "lead-readiness",
    runScan: runLeadReadinessScan,
  });
}