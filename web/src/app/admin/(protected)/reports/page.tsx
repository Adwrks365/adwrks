import { requireAgencySession } from "@/lib/admin/auth";
import { AdminPlaceholder } from "@/components/admin";

export default async function AdminReportsPage() {
  await requireAgencySession("manager");
  return (
    <AdminPlaceholder
      title="דוחות"
      description="ייצוא PDF ממותג ושיתוף דוחות ללקוח — שלב B5."
      phase="B5"
    />
  );
}