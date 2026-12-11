import { PublicProfessionalAuditReportPage } from "@/components/report/PublicProfessionalAuditReportPage";

type Props = { params: Promise<{ token: string }> };

export const metadata = {
  title: "דוח בדיקת אתר",
  robots: { index: false, follow: false },
};

export default async function SharedAuditReportPage({ params }: Props) {
  const { token } = await params;
  return <PublicProfessionalAuditReportPage token={token} />;
}