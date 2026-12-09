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
  if (!session || session.role !== "admin") {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  if (!assertAdminMutationRequest(request)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const { leadId } = await params;
  const body = (await request.json()) as { status?: string; notes?: string };
  if (!body.status || !isAgencyLeadStatus(body.status)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const lane = getAgencyDataLane();
  const supabase = await createAdminServerClient();
  const { data: existing } = await supabase
    .from("agency_leads")
    .select("lead_id")
    .eq("lead_id", leadId)
    .eq("data_lane", lane)
    .maybeSingle();

  if (!existing) return NextResponse.json({ ok: false }, { status: 404 });

  const { error } = await supabase
    .from("agency_leads")
    .update({
      status: body.status,
      notes: body.notes?.trim() ?? undefined,
      updated_at: new Date().toISOString(),
    })
    .eq("lead_id", leadId)
    .eq("data_lane", lane);

  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true });
}