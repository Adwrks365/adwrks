import { AdminProfessionalAuditResult } from "@/components/admin/AdminProfessionalAuditResult";
import { requireAgencySession } from "@/lib/admin/auth";

type Props = { params: Promise<{ checkId: string }> };

export default async function ProfessionalAuditResultPage({ params }: Props) {
  await requireAgencySession("admin");
  const { checkId } = await params;
  return <AdminProfessionalAuditResult checkId={checkId} />;
}