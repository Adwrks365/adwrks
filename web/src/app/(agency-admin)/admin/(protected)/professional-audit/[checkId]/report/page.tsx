import { AdminProfessionalAuditClientReport } from "@/components/admin/AdminProfessionalAuditClientReport";
import { requireAgencySession } from "@/lib/admin/auth";

type Props = { params: Promise<{ checkId: string }> };

export const metadata = {
  title: "דוח ללקוח — בדיקה מקצועית",
  robots: { index: false, follow: false },
};

export default async function ProfessionalAuditClientReportPage({ params }: Props) {
  await requireAgencySession("admin");
  const { checkId } = await params;
  return <AdminProfessionalAuditClientReport checkId={checkId} />;
}