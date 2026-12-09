import { NextResponse } from "next/server";
import { assertAdminMutationRequest } from "@/lib/admin/admin-csrf";
import { getAgencySession } from "@/lib/admin/auth";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { isAgencyLeadStatus } from "@/lib/admin/lead-status";
import { createAdminServerClient } from "@/lib/admin/supabase-server";

type Params = { params: Promise<{ leadId: string }> };

export async function GET(_request: Request, { params }: Params) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { leadId } = await params;
  const lane = getAgencyDataLane();
  const supabase = await createAdminServerClient();
  const { data, error } = await supabase
    .from("agency_leads")
    .select("*")
    .eq("lead_id", leadId)
    .eq("data_lane", lane)
    .maybeSingle();

  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false }, { status: 404 });
  return NextResponse.json({ ok: true, lead: data });
}

export async function PATCH(request: Request, { params }: Params) {
  const session = await getAgencySession();
  if (!session) {
    return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ ok: false, code: "forbidden" }, { status: 403 });
  }
  if (!assertAdminMutationRequest(request)) {
    console.warn("admin_lead_patch_csrf_rejected", { leadId: (await params).leadId });
    return NextResponse.json({ ok: false, code: "csrf" }, { status: 403 });
  }

  const { leadId } = await params;
  const body = (await request.json()) as { status?: string; notes?: string };
  if (body.status && !isAgencyLeadStatus(body.status)) {
    return NextResponse.json({ ok: false, code: "validation" }, { status: 400 });
  }
  if (!body.status && body.notes === undefined) {
    return NextResponse.json({ ok: false, code: "validation" }, { status: 400 });
  }

  const lane = getAgencyDataLane();
  const supabase = await createAdminServerClient();
  const { data: existing } = await supabase
    .from("agency_leads")
    .select("lead_id")
    .eq("lead_id", leadId)
    .eq("data_lane", lane)
    .maybeSingle();

  if (!existing) return NextResponse.json({ ok: false, code: "not_found" }, { status: 404 });

  const patch: { status?: string; notes?: string | null; updated_at: string } = {
    updated_at: new Date().toISOString(),
  };
  if (body.status) patch.status = body.status;
  if (body.notes !== undefined) patch.notes = body.notes.trim() || null;

  const { data: updated, error } = await supabase
    .from("agency_leads")
    .update(patch)
    .eq("lead_id", leadId)
    .eq("data_lane", lane)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("admin_lead_patch_db_error", { code: error.code });
    return NextResponse.json({ ok: false, code: "server" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, lead: updated });
}