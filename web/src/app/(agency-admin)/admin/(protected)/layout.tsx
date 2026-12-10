import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { requireAgencySession } from "@/lib/admin/auth";

export default async function AdminProtectedLayout({ children }: { children: ReactNode }) {
  const session = await requireAgencySession("manager");
  return (
    <AdminShell
      role={session.role}
      displayName={session.displayName}
      email={session.email}
      showPreviewBadge={getAgencyDataLane() === "preview"}
    >
      {children}
    </AdminShell>
  );
}