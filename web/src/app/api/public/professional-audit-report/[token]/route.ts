import { NextResponse } from "next/server";
import {
  checkPublicReportRateLimitAsync,
  publicReportRateLimitKey,
} from "@/lib/professional-audit/public-report-rate-limit";
import { loadClientReportByCheckId } from "@/lib/professional-audit/load-client-report";
import { resolveProfessionalAuditShareToken } from "@/lib/professional-audit/share-store";

type Ctx = { params: Promise<{ token: string }> };

const NO_STORE = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

export async function GET(request: Request, ctx: Ctx) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const rl = await checkPublicReportRateLimitAsync(publicReportRateLimitKey(ip));
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, code: "rate_limited" },
      { status: 429, headers: { ...NO_STORE, "Retry-After": String(rl.retryAfterSec ?? 60) } },
    );
  }

  const { token } = await ctx.params;
  if (!token || token.length < 16) {
    return NextResponse.json({ ok: false }, { status: 404, headers: NO_STORE });
  }

  const resolved = await resolveProfessionalAuditShareToken(token);
  if (!resolved) {
    return NextResponse.json({ ok: false, code: "not_found" }, { status: 404, headers: NO_STORE });
  }

  const report = await loadClientReportByCheckId(resolved.checkId, resolved.dataLane);
  if (!report) {
    return NextResponse.json({ ok: false, code: "report_unavailable" }, { status: 404, headers: NO_STORE });
  }

  return NextResponse.json({ ok: true, report }, { headers: NO_STORE });
}