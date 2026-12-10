import { AdminLeadsWorkspace } from "@/components/admin/AdminLeadsWorkspace";
import { agencyLeadsStoreEnabled, requireAgencySession } from "@/lib/admin/auth";

export default async function AdminLeadsPage() {
  const session = await requireAgencySession("manager");
  return (
    <AdminLeadsWorkspace canEdit={session.role === "admin"} storeEnabled={agencyLeadsStoreEnabled()} />
  );
}