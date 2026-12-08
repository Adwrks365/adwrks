import { createAdminServerClient } from "@/lib/admin/supabase-server";
import { agencyLeadsStoreEnabled, requireAgencySession } from "@/lib/admin/auth";
import { AdminLeadsTable } from "@/components/admin/AdminLeadsTable";

export default async function AdminLeadsPage() {
  const session = await requireAgencySession("manager");
  if (!agencyLeadsStoreEnabled()) {
    return (
      <div className="admin-card" dir="rtl">
        <h1 className="text-xl font-bold">לידים</h1>
        <p className="mt-2 text-sm text-slate-600">
          טבלת `agency_leads` עדיין לא מחוברת. לאחר החלת SQL מאושר, הגדירו `AGENCY_LEADS_STORE=supabase` ב-Preview
          בלבד.
        </p>
      </div>
    );
  }

  const supabase = await createAdminServerClient();
  const { data: leads, error } = await supabase
    .from("agency_leads")
    .select(
      "lead_id, full_name, business_name, phone, email, website_url, source_label, tool_id, page_path, locale, status, notes, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="admin-card" dir="rtl">
      <h1 className="text-xl font-bold">לידים</h1>
      {error ? (
        <p className="mt-2 text-sm text-red-600">לא ניתן לטעון לידים — ודאו שה-SQL הוחל והמשתמש מורשה.</p>
      ) : (
        <AdminLeadsTable leads={leads ?? []} canEdit={session.role === "admin"} />
      )}
    </div>
  );
}