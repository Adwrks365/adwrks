"use client";

import { useEffect, useState } from "react";
import { ProfessionalAuditClientReportView } from "@/components/admin/professional-audit/ProfessionalAuditClientReportView";
import type { ClientSafeReport } from "@/lib/professional-audit/client-report-model";

export function PublicProfessionalAuditReportPage({ token }: { token: string }) {
  const [report, setReport] = useState<ClientSafeReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/public/professional-audit-report/${encodeURIComponent(token)}/`);
      const json = (await res.json()) as { ok?: boolean; report?: ClientSafeReport };
      if (!res.ok || !json.ok || !json.report) {
        setError("הקישור אינו תקף או שפג תוקפו.");
        return;
      }
      setReport(json.report);
    })();
  }, [token]);

  if (error) {
    return (
      <div className="admin-client-report" dir="rtl">
        <p>{error}</p>
      </div>
    );
  }
  if (!report) return <p className="admin-muted" dir="rtl">טוען דוח…</p>;
  return <ProfessionalAuditClientReportView report={report} showActions={false} />;
}