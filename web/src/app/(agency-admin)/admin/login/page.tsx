import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAgencySession } from "@/lib/admin/auth";
import { adminAuthConfigured } from "@/lib/admin/supabase-server";
import { redirect } from "next/navigation";

export default async function AdminLoginPage() {
  const session = await getAgencySession();
  if (session) redirect("/admin/");
  const configured = adminAuthConfigured();
  return (
    <div className="admin-login-page" dir="rtl">
      <div className="admin-login-bg" aria-hidden />
      <section className="admin-login-card">
        <AdminLoginBrand />
        <header className="admin-login-header">
          <h1 className="admin-login-title">כניסה למערכת הניהול</h1>
          <p className="admin-login-subtitle">
            גישה מאובטחת ללידים, סטטוסים והיסטוריית בדיקות — לצוות ADWRKS בלבד.
          </p>
        </header>
        {!configured ? (
          <div className="admin-alert admin-alert--info" role="status">
            Supabase Auth לא הוגדר בסביבה זו. נדרשים `SUPABASE_URL` ו-`NEXT_PUBLIC_SUPABASE_ANON_KEY` (פרויקט
            zdtdypwndphsytdsckto בלבד). אין רישום ציבורי — יצירת מנהל ראשון דרך Supabase Dashboard + שורת
            `agency_admin_profiles`.
          </div>
        ) : (
          <AdminLoginForm />
        )}
      </section>
    </div>
  );
}

function AdminLoginBrand() {
  return (
    <div className="admin-login-brand">
      <span className="admin-login-logo" aria-hidden>
        ADWRKS
      </span>
      <span className="admin-login-logo-badge">365</span>
      <p className="admin-login-brand-line">מערכת ניהול פניות ותשתית</p>
    </div>
  );
}