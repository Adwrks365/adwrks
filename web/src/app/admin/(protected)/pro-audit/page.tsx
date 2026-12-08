import { requireAgencySession } from "@/lib/admin/auth";
import { AdminPlaceholder } from "@/components/admin";

export default async function AdminProAuditPage() {
  await requireAgencySession("admin");
  return (
    <AdminPlaceholder
      title="בדיקה מקצועית חדשה"
      description="בחירה ידנית של רכיבי בדיקה, אומדן עלות לפני הרצה ודוח ממותג — יפותח ב-B2. לא ניתן להפעיל lane מקצועי דרך API ציבורי."
    />
  );
}