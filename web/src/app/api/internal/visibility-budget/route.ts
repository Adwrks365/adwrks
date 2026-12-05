import { NextResponse } from "next/server";
import {
  getSupabaseBudgetConfig,
  utcDayKey,
  validateVisibilityBudgetConfig,
  visibilityBudgetAdminSecret,
  visibilityDailySpendCapUsd,
  visibilityGlobalDailyReports,
} from "@/lib/visibility-budget/config";
import { getVisibilityBudgetStore } from "@/lib/visibility-budget/store";

export const runtime = "nodejs";

function authorized(request: Request): boolean {
  const secret = visibilityBudgetAdminSecret();
  if (!secret) return false;
  const header = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  return header === secret;
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }
  const config = validateVisibilityBudgetConfig();
  const store = getVisibilityBudgetStore();
  const dayKey = utcDayKey();
  const snapshot = store ? await store.snapshot(dayKey) : null;
  const supabase = getSupabaseBudgetConfig();
  return NextResponse.json({
    dayKey,
    configOk: config.ok,
    configReason: config.ok ? null : config.reason,
    projectRef: supabase?.projectRef ?? null,
    globalDailyReports: visibilityGlobalDailyReports(),
    dailySpendCapUsd: visibilityDailySpendCapUsd(),
    snapshot,
  });
}