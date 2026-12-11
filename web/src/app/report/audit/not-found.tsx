import Link from "next/link";

export default function PublicAuditReportNotFound() {
  return (
    <div className="admin-client-report admin-client-report--pro" dir="rtl">
      <header className="admin-client-report__header">
        <h1 className="admin-card-title">הקישור אינו זמין</h1>
        <p className="admin-muted">
          הקישור לא תקף, פג תוקפו או בוטל. אם קיבלתם דוח באימייל, בקשו קישור מעודכן מ־ADWRKS 365.
        </p>
      </header>
      <p>
        <Link href="https://adwrks.co.il/" className="admin-btn admin-btn--secondary">
          חזרה לאתר ADWRKS
        </Link>
      </p>
    </div>
  );
}