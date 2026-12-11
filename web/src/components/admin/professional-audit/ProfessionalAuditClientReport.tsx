"use client";

import { useEffect } from "react";
import { ProfessionalAuditResultPanels, type ResultViewModel } from "./ProfessionalAuditResultPanels";

export function ProfessionalAuditClientReport({ model }: { model: ResultViewModel }) {
  useEffect(() => {
    document.documentElement.classList.add("admin-client-report-mode");
    return () => document.documentElement.classList.remove("admin-client-report-mode");
  }, []);

  return (
    <div className="admin-client-report" dir="rtl">
      <header className="admin-client-report__header">
        <p className="admin-client-report__brand">ADWRKS 365</p>
        <p className="admin-muted">דוח בדיקה מקצועית לאתר</p>
      </header>
      <ProfessionalAuditResultPanels model={{ ...model, clientReport: true }} />
      <footer className="admin-client-report__footer">
        <p>
          <strong>ADWRKS 365</strong> — סוכנות שיווק דיגיטלי
        </p>
        <p className="admin-muted">דוח זה הופק לצורך תיעוד והמלצות — לא כולל עלויות פנימיות או נתוני מערכת ניהול.</p>
        <p>
          יצירת קשר: <span dir="ltr">https://www.adwrks.co.il</span>
        </p>
      </footer>
      <div className="admin-client-report__actions no-print">
        <button type="button" className="admin-btn admin-btn--primary" onClick={() => window.print()}>
          הדפסה / שמירה כ-PDF
        </button>
      </div>
    </div>
  );
}