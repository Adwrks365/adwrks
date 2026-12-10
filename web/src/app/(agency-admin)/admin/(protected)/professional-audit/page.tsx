import { AdminProfessionalAudit } from "@/components/admin/AdminProfessionalAudit";
import { requireAgencySession } from "@/lib/admin/auth";

export default async function ProfessionalAuditPage() {
  const session = await requireAgencySession("admin");
  return <AdminProfessionalAudit canRun={session.role === "admin"} />;
}