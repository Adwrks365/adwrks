import Link from "next/link";
import { AdminForgotPasswordForm } from "@/components/admin/AdminForgotPasswordForm";
import { AdminLogo } from "@/components/admin/AdminLogo";
import { adminPasswordRecoveryEnabled } from "@/lib/admin/password-recovery";

export default function AdminForgotPasswordPage() {
  const enabled = adminPasswordRecoveryEnabled();

  return (
    <div className="admin-login-page" dir="rtl">
      <div className="admin-login-bg" aria-hidden />
      <section className="admin-login-card">
        <AdminLogo compact />
        <header className="admin-login-header">
          <h1 className="admin-login-title">שחזור סיסמה</h1>
          <p className="admin-login-subtitle">
            הזינו את כתובת האימייל של חשבון הניהול. נשלח קישור לאיפוס אם החשבון קיים.
          </p>
        </header>
        {!enabled ? (
          <RecoveryDisabledNotice />
        ) : (
          <AdminForgotPasswordForm />
        )}
      </section>
    </div>
  );
}

function RecoveryDisabledNotice() {
  return (
    <div>
      <div className="admin-alert admin-alert--info" role="status">
        שחזור סיסמה טרם הופעל בסביבה זו. נדרשות הגדרות Supabase (Redirect URL, SMTP ותבנית מייל) ואישור
        בעלים. פנו למנהל המערכת.
      </div>
      <p className="admin-login-back">
        <Link className="admin-link" href="/admin/login/">
          חזרה להתחברות
        </Link>
      </p>
    </div>
  );
}