import { AdminLogo } from "@/components/admin/AdminLogo";
import { AdminResetPasswordForm } from "@/components/admin/AdminResetPasswordForm";
import { adminPasswordRecoveryEnabled } from "@/lib/admin/password-recovery";

export default async function AdminResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  const enabled = adminPasswordRecoveryEnabled();

  return (
    <div className="admin-login-page" dir="rtl">
      <div className="admin-login-bg" aria-hidden />
      <section className="admin-login-card">
        <AdminLogo compact />
        <header className="admin-login-header">
          <h1 className="admin-login-title">סיסמה חדשה</h1>
          <p className="admin-login-subtitle">בחרו סיסמה חזקה שלא השתמשתם בה בעבר.</p>
        </header>
        {!enabled ? (
          <p className="admin-lead">שחזור סיסמה אינו זמין בסביבה זו.</p>
        ) : (
          <AdminResetPasswordForm linkError={sp.error === "link_expired"} />
        )}
      </section>
    </div>
  );
}