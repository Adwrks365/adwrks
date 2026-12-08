import { requireAgencySession } from "@/lib/admin/auth";
import { AdminPlaceholder } from "@/components/admin";

export default async function AdminUsagePage() {
  await requireAgencySession("manager");
  return (
    <AdminPlaceholder
      title="שימוש ותקציב"
      description="תקציב מקצועי (lane: professional) אינו מופעל ב-B1. תקציב כלי הנראות הציבורי נשאר ללא שינוי (PR #71)."
      phase="B2"
    />
  );
}