"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ClientSafeReport } from "@/lib/professional-audit/client-report-model";
import { SITE } from "@/lib/site";
import { ProfessionalAuditResultPanels, type ResultViewModel } from "./ProfessionalAuditResultPanels";
import { BdiLtr } from "./RtlText";
import { downloadPdfFromElement } from "@/lib/professional-audit/download-audit-pdf";

function toResultViewModel(report: ClientSafeReport): ResultViewModel {
  return {
    websiteUrl: report.websiteUrl,
    businessName: report.businessName,
    createdAt: report.checkedAt,
    finishedAt: report.finishedAt,
    presentedAt: report.presentedAt,
    status: "completed",
    modules: report.modules,
    clientReport: true,
  };
}

type Props = {
  report: ClientSafeReport;
  showActions?: boolean;
};

export function ProfessionalAuditClientReportView({ report, showActions = true }: Props) {
  const [pdfBusy, setPdfBusy] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("admin-client-report-mode");
    return () => document.documentElement.classList.remove("admin-client-report-mode");
  }, []);

  return (
    <div className="admin-client-report admin-client-report--pro" dir="rtl">
      <header className="admin-client-report__header">
        <Image src={SITE.logoFull} alt={SITE.name} width={180} height={60} className="admin-client-report__logo" />
        <p className="admin-muted">דוח ללקוח · {SITE.name}</p>
      </header>

      <ProfessionalAuditResultPanels model={toResultViewModel(report)} />

      <footer className="admin-client-report__footer">
        <p>
          <strong>{SITE.name}</strong> — {SITE.tagline}
        </p>
        <p>
          {SITE.phoneDisplay} · <BdiLtr>{SITE.email}</BdiLtr> · <BdiLtr>{SITE.domain}</BdiLtr>
        </p>
        <p className="admin-muted">
          דוח זה נועד ללקוח בלבד — ללא עלויות API, תקציבים או נתוני מערכת פנימית. PDF מבוסס תמונה — הטקסט אינו ניתן לחיפוש.
        </p>
      </footer>

      {showActions ? (
        <div className="admin-client-report__actions no-print">
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            disabled={pdfBusy}
            onClick={async () => {
              const el = document.getElementById("admin-audit-report-root");
              if (!el) return;
              setPdfBusy(true);
              try {
                await downloadPdfFromElement(
                  el,
                  `adwrks-audit-${report.businessName.slice(0, 24).replace(/\s+/g, "-")}.pdf`,
                );
              } finally {
                setPdfBusy(false);
              }
            }}
          >
            {pdfBusy ? "מייצר PDF…" : "הורדת PDF"}
          </button>
          <button type="button" className="admin-btn admin-btn--secondary" onClick={() => window.print()}>
            הדפסה
          </button>
        </div>
      ) : null}
    </div>
  );
}