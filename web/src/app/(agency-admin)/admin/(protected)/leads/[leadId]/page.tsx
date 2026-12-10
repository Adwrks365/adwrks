import { AdminLeadDetail } from "@/components/admin/AdminLeadDetail";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { agencyLeadsStoreEnabled, requireAgencySession } from "@/lib/admin/auth";
import { createAdminServerClient } from "@/lib/admin/supabase-server";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ leadId: string }> };

export default async function AdminLeadDetailPage({ params }: Props) {
  const session = await requireAgencySession("manager");
  if (!agencyLeadsStoreEnabled()) {
    return (
      <div className="admin-card">
        <h1 className="admin-h1">פרטי פנייה</h1>
        <p className="admin-lead">שמירת לידים אינה מופעלת בסביבה זו.</p>
      </div>
    );
  }

  const { leadId } = await params;
  const supabase = await createAdminServerClient();
  const { data: lead } = await supabase
    .from("agency_leads")
    .select("*")
    .eq("lead_id", leadId)
    .eq("data_lane", getAgencyDataLane())
    .maybeSingle();

  if (!lead) notFound();

  const row: Record<string, string | null> = {};
  for (const [k, v] of Object.entries(lead)) {
    row[k] = v == null ? null : String(v);
  }

  return <AdminLeadDetail lead={row} canEdit={session.role === "admin"} />;
}