"use client";

import Image from "next/image";
import type { ClientSafeReport } from "@/lib/professional-audit/client-report-model";
import { SITE } from "@/lib/site";
import { formatAdminDateTime } from "@/lib/admin/format-admin-datetime";
import { ProfessionalAuditResultPanels, type ResultViewModel } from "./ProfessionalAuditResultPanels";
import { BdiLtr } from "./RtlText";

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
    pdfMode: true,
  };
}

/** Off-screen mount target for client-safe PDF capture (html2canvas). */
export function ClientAuditPdfDocument({ report }: { report: ClientSafeReport }) {
  const titleName = report.businessName?.trim() || "דוח בדיקה מקצועית";
  return (
    <div
      id="client-audit-pdf-root"
      className="admin-client-report admin-client-report--pro admin-client-report--pdf"
      dir="rtl"
    >
      <header className="admin-client-report__header admin-client-report__header--pdf">
        <Image src={SITE.logoFull} alt={SITE.name} width={200} height={64} className="admin-client-report__logo" priority />
        <h1 className="admin-client-report__pdf-title">דוח בדיקת אתר מקצועי</h1>
        <p className="admin-client-report__pdf-subtitle">
          <strong>{titleName}</strong>
        </p>
        <p className="admin-muted">
          <BdiLtr>{report.websiteUrl}</BdiLtr>
        </p>
        <p className="admin-muted">
          תאריך בדיקה: {formatAdminDateTime(report.checkedAt)}
          {report.finishedAt ? <> · הושלמה: {formatAdminDateTime(report.finishedAt)}</> : null}
          <> · הופק: {formatAdminDateTime(report.presentedAt)}</>
        </p>
        <p className="admin-muted">
          {SITE.phoneDisplay} · <BdiLtr>{SITE.email}</BdiLtr> · <BdiLtr>{SITE.domain}</BdiLtr>
        </p>
      </header>

      <ProfessionalAuditResultPanels model={toResultViewModel(report)} />

      <footer className="admin-client-report__footer admin-client-report__footer--pdf">
        <p>
          <strong>{SITE.name}</strong> — {SITE.tagline}
        </p>
        <p className="admin-muted">דוח ללקוח בלבד · ללא נתוני מערכת פנימיים</p>
      </footer>
    </div>
  );
}