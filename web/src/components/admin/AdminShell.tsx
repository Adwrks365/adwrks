import type { AgencyRole } from "@/lib/admin/auth";
import { AdminShellClient } from "./AdminShellClient";

type AdminShellProps = {
  role: AgencyRole;
  displayName: string | null;
  children: React.ReactNode;
};

export function AdminShell({ role, displayName, children }: AdminShellProps) {
  return (
    <AdminShellClient role={role} displayName={displayName}>
      {children}
    </AdminShellClient>
  );
}