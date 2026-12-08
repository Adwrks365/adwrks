import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAgencySession } from "@/lib/admin/auth";
import { adminAuthConfigured } from "@/lib/admin/supabase-server";
import { redirect } from "next/navigation";

export default async function AdminLoginPage() {
  const session = await getAgencySession();
  if (session) redirect("/admin/");
  const configured = adminAuthConfigured();
  return (
    <section className="admin-card mx-auto mt-16 max-w-md" dir="rtl">
      <h1 className="text-xl font-bold">כניסה למערכת הניהול</h1>
      {!configured ? (
        <p className="mt-3 text-sm text-slate-600">
          Supabase Auth לא הוגדר בסביבה זו. נדרשים `SUPABASE_URL` ו-`NEXT_PUBLIC_SUPABASE_ANON_KEY` (פרויקט
          zdtdypwndphsytdsckto בלבד). אין רישום ציבורי — יצירת מנהל ראשון דרך Supabase Dashboard + שורת
          `agency_admin_profiles`.
        </p>
      ) : (
        <AdminLoginForm />
      )}
    </section>
  );
}