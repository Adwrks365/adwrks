import { requireAgencySession } from "@/lib/admin/auth";
import { AdminPlaceholder } from "@/components/admin";

export default async function AdminHistoryPage() {
  await requireAgencySession("manager");
  return (
    <AdminPlaceholder
      title="היסטוריית בדיקות"
      description="ארכיון דוחות בטבלת agency_check_runs — תצוגה וסינון יתווספו לאחר החלת SQL ובשלב B2."
      phase="B2"
    />
  );
}