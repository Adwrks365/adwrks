import { NextResponse } from "next/server";
import {
  VISIBILITY_DAILY_SPEND_CAP_USD,
  VISIBILITY_GLOBAL_DAILY_REPORTS,
  utcDayKey,
  visibilityBudgetAdminSecret,
} from "@/lib/visibility-budget/config";
import { getVisibilityBudgetStore } from "@/lib/visibility-budget/store";

export const runtime = "nodejs";

function authorized(request: Request): boolean {
  const secret = visibilityBudgetAdminSecret();
  if (!secret) return false;
  const header = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  const query = new URL(request.url).searchParams.get("secret")?.trim();
  return header === secret || query === secret;
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }
  const store = getVisibilityBudgetStore();
  const dayKey = utcDayKey();
  const snapshot = await store.snapshot(dayKey);
  return NextResponse.json({
    dayKey,
    globalDailyReports: VISIBILITY_GLOBAL_DAILY_REPORTS,
    dailySpendCapUsd: VISIBILITY_DAILY_SPEND_CAP_USD,
    snapshot,
  });
}