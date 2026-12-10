import { Suspense } from "react";
import { AdminProfessionalAudit } from "@/components/admin/AdminProfessionalAudit";
import { requireAgencySession } from "@/lib/admin/auth";

export default async function ProfessionalAuditPage() {
  const session = await requireAgencySession("admin");
  return (
    <Suspense fallback={<p className="admin-muted">טוען…</p>}>
      <AdminProfessionalAudit canRun={session.role === "admin"} />
    </Suspense>
  );
}