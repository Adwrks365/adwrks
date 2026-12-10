import { AdminCheckHistory } from "@/components/admin/AdminCheckHistory";
import { agencyLeadsStoreEnabled, requireAgencySession } from "@/lib/admin/auth";

export default async function AdminHistoryPage() {
  await requireAgencySession("manager");
  return <AdminCheckHistory storeEnabled={agencyLeadsStoreEnabled()} />;
}