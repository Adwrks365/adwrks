import { NextResponse } from "next/server";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";

type Ctx = { params: Promise<{ checkId: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ ok: false, code: "forbidden" }, { status: 403 });

  const { checkId } = await ctx.params;
  const lane = getAgencyDataLane();
  const supabase = await createAdminServerClient();
  const { data, error } = await supabase
    .from("agency_check_runs")
    .select(
      "check_id, tool_id, lane, data_lane, website_url, status, result_json, components, created_at, completed_at, lead_id, schema_version",
    )
    .eq("check_id", checkId)
    .eq("data_lane", lane)
    .eq("tool_id", "professional_audit")
    .maybeSingle();

  if (error || !data) return NextResponse.json({ ok: false }, { status: 404 });
  return NextResponse.json({ ok: true, run: data });
}