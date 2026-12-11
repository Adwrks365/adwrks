"use client";

import { ProfessionalAuditClientReportView } from "@/components/admin/professional-audit/ProfessionalAuditClientReportView";
import type { ClientSafeReport } from "@/lib/professional-audit/client-report-model";

export function PublicProfessionalAuditReportPage({ report }: { report: ClientSafeReport }) {
  return <ProfessionalAuditClientReportView report={report} showActions />;
}