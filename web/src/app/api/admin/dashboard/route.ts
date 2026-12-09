import { NextResponse } from "next/server";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";

export async function GET(request: Request) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const url = new URL(request.url);
  const from = url.searchParams.get("from")?.trim();
  const to = url.searchParams.get("to")?.trim();
  const lane = getAgencyDataLane();
  const supabase = await createAdminServerClient();

  let base = supabase.from("agency_leads").select("lead_id, status, source_label, tool_id, created_at", { count: "exact" }).eq("data_lane", lane);
  if (from) base = base.gte("created_at", from);
  if (to) base = base.lte("created_at", `${to}T23:59:59.999Z`);

  const { data: leads, error, count } = await base;
  if (error) return NextResponse.json({ ok: false }, { status: 500 });

  const rows = leads ?? [];
  const byStatus: Record<string, number> = {};
  const bySource: Record<string, number> = {};
  for (const row of rows) {
    byStatus[row.status] = (byStatus[row.status] ?? 0) + 1;
    const src = row.tool_id ?? row.source_label ?? "unknown";
    bySource[src] = (bySource[src] ?? 0) + 1;
  }

  const recent = [...rows]
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .slice(0, 8);

  const trendMap = new Map<string, number>();
  for (const row of rows) {
    const day = row.created_at.slice(0, 10);
    trendMap.set(day, (trendMap.get(day) ?? 0) + 1);
  }
  const trend = [...trendMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, value]) => ({ date, value }));

  return NextResponse.json({
    ok: true,
    lane,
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