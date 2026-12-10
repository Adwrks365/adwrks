import { NextResponse } from "next/server";
import { assertAdminMutationRequest, ADMIN_ACTION_HEADER_NAME } from "@/lib/admin/admin-csrf";
import { getAgencySession } from "@/lib/admin/auth";
import { isAgencyLeadStatus } from "@/lib/admin/lead-status";
import { fetchLeadsPage, parseLeadsListQuery } from "@/lib/admin/leads-query";
import { createAdminServerClient } from "@/lib/admin/supabase-server";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";

export async function GET(request: Request) {
  const session = await getAgencySession();
  if (!session) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const url = new URL(request.url);
  const query = parseLeadsListQuery(url.searchParams);
  const supabase = await createAdminServerClient();
  const { data, error, count } = await fetchLeadsPage(supabase, query);
  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({
    ok: true,
    lane: getAgencyDataLane(),
    page: query.page ?? 1,
    pageSize: query.pageSize ?? 25,
    total: count ?? 0,
    leads: data ?? [],
  });
}

export async function PATCH(request: Request) {
  const session = await getAgencySession();
  if (!session) {
    return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ ok: false, code: "forbidden" }, { status: 403 });
  }
  if (!assertAdminMutationRequest(request)) {
    console.warn("admin_leads_patch_csrf_rejected");
    return NextResponse.json({ ok: false, code: "csrf" }, { status: 403 });
  }

  const body = (await request.json()) as { leadId?: string; status?: string; notes?: string };
  if (!body.leadId || !body.status || !isAgencyLeadStatus(body.status)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const lane = getAgencyDataLane();
  const supabase = await createAdminServerClient();
  const { data: existing, error: readError } = await supabase
    .from("agency_leads")
    .select("lead_id")
    .eq("lead_id", body.leadId)
    .eq("data_lane", lane)
    .maybeSingle();

  if (readError || !existing) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const { error } = await supabase
    .from("agency_leads")
    .update({
      status: body.status,
      notes: body.notes?.trim() || undefined,
      updated_at: new Date().toISOString(),
    })
    .eq("lead_id", body.leadId)
    .eq("data_lane", lane);

  if (error) {
    console.error("admin_leads_patch_db_error", { code: error.code });
    return NextResponse.json({ ok: false, code: "server" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export function OPTIONS() {
  return new NextResponse(null, {
    headers: { Allow: "GET, PATCH, OPTIONS", [ADMIN_ACTION_HEADER_NAME]: "1" },
  });
}