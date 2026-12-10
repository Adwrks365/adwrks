import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { agencyLeadsStoreEnabled } from "@/lib/admin/auth";

export default function AdminOverviewPage() {
  return <AdminDashboard storeEnabled={agencyLeadsStoreEnabled()} />;
}