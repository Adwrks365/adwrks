import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminLogo } from "@/components/admin/AdminLogo";
import { getAgencySession } from "@/lib/admin/auth";
import { adminPasswordRecoveryEnabled } from "@/lib/admin/password-recovery";
import { adminAuthConfigured } from "@/lib/admin/supabase-server";
import { redirect } from "next/navigation";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ logged_out?: string }>;
}) {
  const session = await getAgencySession();
  if (session) redirect("/admin/");
  const configured = adminAuthConfigured();
  const recovery = adminPasswordRecoveryEnabled();
  const sp = await searchParams;
  const loggedOut = sp.logged_out === "1";

  return (
    <div className="admin-login-page" dir="rtl">
      <div className="admin-login-bg" aria-hidden />
      <section className="admin-login-card">
        <AdminLogo />
        <header className="admin-login-header">
          <h1 className="admin-login-title">כניסה למערכת הניהול</h1>
          <p className="admin-login-subtitle">
            גישה מאובטחת ללידים, סטטוסים והיסטוריית בדיקות — לצוות ADWRKS בלבד.
          </p>
        </header>
        {loggedOut ? (
          <div className="admin-alert admin-alert--success" role="status">
            <span className="admin-alert__icon" aria-hidden>
              ✓
            </span>
            <span>התנתקתם בהצלחה.</span>
          </div>
        ) : null}
        {!configured ? (
          <div className="admin-alert admin-alert--info" role="status">
            ההתחברות אינה מוגדרת בסביבה זו. פנו למנהל המערכת להגדרת Supabase.
          </div>
        ) : (
          <AdminLoginForm passwordRecoveryEnabled={recovery} />
        )}
      </section>
    </div>
  );
}