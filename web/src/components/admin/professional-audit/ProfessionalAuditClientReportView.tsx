"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { formatAdminDateTime } from "@/lib/admin/format-admin-datetime";
import type { ClientSafeReport } from "@/lib/professional-audit/client-report-model";
import { labelProfessionalModule } from "@/lib/professional-audit/display-labels";
import { SITE } from "@/lib/site";
import { ProfessionalAuditResultPanels, type ResultViewModel } from "./ProfessionalAuditResultPanels";
import { BdiLtr } from "./RtlText";

function toResultViewModel(report: ClientSafeReport): ResultViewModel {
  return {
    websiteUrl: report.websiteUrl,
    businessName: report.businessName,
    createdAt: report.checkedAt,
    finishedAt: report.finishedAt,
    status: "completed",
    modules: report.modules,
    clientReport: true,
  };
}

async function downloadPdfFromElement(el: HTMLElement, filename: string) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);
  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
  });
  const img = canvas.toDataURL("image/jpeg", 0.92);
  const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const imgH = (canvas.height * pageW) / canvas.width;
  let y = 0;
  let remaining = imgH;
  while (remaining > 0) {
    pdf.addImage(img, "JPEG", 0, y === 0 ? 0 : -y, pageW, imgH);
    remaining -= pageH;
    if (remaining > 0) {
      pdf.addPage();
      y += pageH;
    }
  }
  pdf.save(filename);
}

type Props = {
  report: ClientSafeReport;
  showActions?: boolean;
};

export function ProfessionalAuditClientReportView({ report, showActions = true }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const blocks = report.executiveBlocks;

  useEffect(() => {
    document.documentElement.classList.add("admin-client-report-mode");
    return () => document.documentElement.classList.remove("admin-client-report-mode");
  }, []);

  const orderedActions = [
    ...blocks.needsAction.map((t) => ({ priority: 1, text: t })),
    ...blocks.needsReview.map((t) => ({ priority: 2, text: t })),
    ...blocks.recommendations.map((t) => ({ priority: 3, text: t })),
  ].sort((a, b) => a.priority - b.priority);

  return (
    <div ref={rootRef} className="admin-client-report admin-client-report--pro" dir="rtl">
      <header className="admin-client-report__header">
        <Image src={SITE.logoFull} alt={SITE.name} width={180} height={60} className="admin-client-report__logo" />
        <h1>דוח בדיקה מקצועית</h1>
        <p className="admin-client-report__meta">
          <strong>{report.businessName}</strong> · <BdiLtr>{report.websiteUrl}</BdiLtr>
        </p>
        <p className="admin-muted">תאריך הבדיקה: {formatAdminDateTime(report.checkedAt)}</p>
      </header>

      <section className="admin-client-report__section">
        <h2>סיכום מנהלים</h2>
        {blocks.ok.length > 0 ? (
          <>
            <h3>מה נמצא תקין</h3>
            <ul>
              {blocks.ok.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </>
        ) : null}
        {orderedActions.length > 0 ? (
          <>
            <h3>המלצות לפי סדר עדיפות</h3>
            <ol>
              {orderedActions.map((item) => (
                <li key={item.text}>{item.text}</li>
              ))}
            </ol>
          </>
        ) : null}
        {blocks.limitations.length > 0 ? (
          <>
            <h3>מגבלות הבדיקה</h3>
            <ul>
              {blocks.limitations.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </>
        ) : null}
      </section>

      <section className="admin-client-report__section">
        <h2>מודולים שנבדקו</h2>
        <ul className="admin-client-report__modules">
          {report.modules.map((m) => (
            <li key={m.moduleId}>
              <strong>{labelProfessionalModule(m.moduleId)}</strong> — {m.summary}
            </li>
          ))}
        </ul>
      </section>

      <div className="admin-client-report__detail">
        <ProfessionalAuditResultPanels model={toResultViewModel(report)} />
      </div>

      <footer className="admin-client-report__footer">
        <p>
          <strong>{SITE.name}</strong> — {SITE.tagline}
        </p>
        <p>
          {SITE.phoneDisplay} · <BdiLtr>{SITE.email}</BdiLtr> · <BdiLtr>{SITE.domain}</BdiLtr>
        </p>
        <p className="admin-muted">
          דוח זה נועד ללקוח בלבד — ללא עלויות API, תקציבים או נתוני מערכת פנימית.
        </p>
      </footer>

      {showActions ? (
        <div className="admin-client-report__actions no-print">
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            disabled={pdfBusy}
            onClick={async () => {
              if (!rootRef.current) return;
              setPdfBusy(true);
              try {
                await downloadPdfFromElement(
                  rootRef.current,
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