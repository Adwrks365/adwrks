import Link from "next/link";
import { agencyLeadsStoreEnabled } from "@/lib/admin/auth";

export default function AdminOverviewPage() {
  const leadsOn = agencyLeadsStoreEnabled();
  return (
    <div className="admin-card" dir="rtl">
      <h1 className="text-2xl font-bold">סקירה כללית</h1>
      <p className="mt-2 text-slate-600">Phase B1 — תשתית ניהול ומרכז כלים ציבורי (ללא בדיקה מקצועית בתשלום).</p>
      <ul className="mt-4 list-disc space-y-1 ps-5 text-sm">
        <li>
          שמירת לידים ב-Supabase:{" "}
          <strong>{leadsOn ? "מופעל (כש-SQL הוחל)" : "כבוי — הגדירו AGENCY_LEADS_STORE=supabase לאחר אישור SQL"}</strong>
        </li>
        <li>תקציב visibility ציבורי בפרודקשן — ללא שינוי בשלב זה.</li>
        <li>
          בדיקה מקצועית בתשלום —{" "}
          <span className="admin-badge-soon">מתוכנן B2</span>
        </li>
      </ul>
      <p className="mt-4">
        <Link href="/admin/leads/" className="text-sky-700 underline">
          מעבר ללידים
        </Link>
      </p>
    </div>
  );
}