"use client";

import { buildClientSafeReport } from "@/lib/professional-audit/client-report-model";
import type { ResultViewModel } from "./ProfessionalAuditResultPanels";
import { ProfessionalAuditClientReportView } from "./ProfessionalAuditClientReportView";

export function ProfessionalAuditClientReport({ model }: { model: ResultViewModel }) {
  const report = buildClientSafeReport({
    businessName: model.businessName,
    websiteUrl: model.websiteUrl,
    createdAt: model.createdAt,
    finishedAt: model.finishedAt,
    modules: model.modules,
  });
  return <ProfessionalAuditClientReportView report={report} />;
}