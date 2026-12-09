import { NextResponse } from "next/server";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { buildDailyTrend, countByToolOrSource } from "@/lib/admin/dashboard-analytics";
import {
  ADMIN_REPORT_TIME_ZONE,
  formatIsraelYmdRangeLabel,
  resolveIsraelDateFilterBounds,
} from "@/lib/admin/admin-report-timezone";
import { createAdminServerClient } from "@/lib/admin/supabase-server";

export async function GET(request: Request) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const url = new URL(request.url);
  const fromParam = url.searchParams.get("from")?.trim();
  const toParam = url.searchParams.get("to")?.trim();
  const bounds = resolveIsraelDateFilterBounds(fromParam, toParam);
  const lane = getAgencyDataLane();
  const supabase = await createAdminServerClient();

  let base = supabase
    .from("agency_leads")
    .select("lead_id, full_name, status, source_label, tool_id, created_at", { count: "exact" })
    .eq("data_lane", lane);
  if (bounds.fromIso) base = base.gte("created_at", bounds.fromIso);
  if (bounds.toIso) base = base.lte("created_at", bounds.toIso);

  const { data: leads, error, count } = await base;
  if (error) return NextResponse.json({ ok: false }, { status: 500 });

  const rows = leads ?? [];
  const byStatus: Record<string, number> = {};
  for (const row of rows) {
    byStatus[row.status] = (byStatus[row.status] ?? 0) + 1;
  }
  const bySource = countByToolOrSource(rows);

  const recent = [...rows]
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .slice(0, 8)
    .map((row) => ({
      lead_id: row.lead_id,
      full_name: row.full_name,
      status: row.status,
      tool_id: row.tool_id,
      source_label: row.source_label,
      created_at: row.created_at,
    }));

  const trend = buildDailyTrend(rows, bounds);

  const range =
    bounds.fromYmd && bounds.toYmd
      ? {
          from: bounds.fromYmd,
          to: bounds.toYmd,
          timeZone: ADMIN_REPORT_TIME_ZONE,
          labelHe: formatIsraelYmdRangeLabel(bounds.fromYmd, bounds.toYmd),
        }
      : null;

  return NextResponse.json({
    ok: true,
    lane,
    range,
    total: count ?? rows.length,
    kpis: {
      total: count ?? rows.length,
      new: byStatus.new ?? 0,
      inProgress: byStatus.in_progress ?? 0,
      won: byStatus.won ?? 0,
    },
    byStatus,
    bySource,
    trend,
    recent,
  });
}