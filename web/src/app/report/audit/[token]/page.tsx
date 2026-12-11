import { notFound } from "next/navigation";
import { PublicProfessionalAuditReportPage } from "@/components/report/PublicProfessionalAuditReportPage";
import { loadClientReportByCheckId } from "@/lib/professional-audit/load-client-report";
import { resolveProfessionalAuditShareToken } from "@/lib/professional-audit/share-store";

type Props = { params: Promise<{ token: string }> };

export const metadata = {
  title: "דוח בדיקת אתר",
  robots: { index: false, follow: false },
};

export default async function SharedAuditReportPage({ params }: Props) {
  const { token } = await params;
  if (!token || token.length < 16) notFound();

  const resolved = await resolveProfessionalAuditShareToken(token);
  if (!resolved) notFound();

  const report = await loadClientReportByCheckId(resolved.checkId, resolved.dataLane);
  if (!report) notFound();

  return <PublicProfessionalAuditReportPage report={report} />;
}