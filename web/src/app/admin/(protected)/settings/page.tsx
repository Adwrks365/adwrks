import { requireAgencySession } from "@/lib/admin/auth";
import { AdminPlaceholder } from "@/components/admin";

export default async function AdminSettingsPage() {
  await requireAgencySession("admin");
  return (
    <AdminPlaceholder
      title="הגדרות"
      description="ניהול מנהלים, retention לדוחות וללידים — לאחר אישור SQL ותהליך יצירת מנהל ראשון מאובטח."
    />
  );
}