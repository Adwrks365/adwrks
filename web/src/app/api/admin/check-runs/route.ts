import { NextResponse } from "next/server";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";

export async function GET(request: Request) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
  const pageSize = 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const lane = getAgencyDataLane();

  const supabase = await createAdminServerClient();
  const { data, error, count } = await supabase
    .from("agency_check_runs")
    .select(
      "check_id, tool_id, website_url, status, created_at, completed_at, lead_id, data_lane, components, cost_micros, result_json",
      { count: "exact" },
    )
    .eq("data_lane", lane)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, page, total: count ?? 0, runs: data ?? [] });
}