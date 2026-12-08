import { NextResponse } from "next/server";
import { getAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";

const ALLOWED_STATUS = new Set([
  "new",
  "in_progress",
  "contacted",
  "proposal_sent",
  "won",
  "not_relevant",
]);

export async function GET() {
  const session = await getAgencySession();
  if (!session) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const supabase = await createAdminServerClient();
  const { data, error } = await supabase
    .from("agency_leads")
    .select("lead_id, full_name, phone, status, created_at")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, leads: data });
}

export async function PATCH(request: Request) {
  const session = await getAgencySession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  const body = (await request.json()) as { leadId?: string; status?: string; notes?: string };
  if (!body.leadId || !body.status || !ALLOWED_STATUS.has(body.status)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const supabase = await createAdminServerClient();
  const { error } = await supabase
    .from("agency_leads")
    .update({
      status: body.status,
      notes: body.notes?.trim() || undefined,
      updated_at: new Date().toISOString(),
    })
    .eq("lead_id", body.leadId);
  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true });
}