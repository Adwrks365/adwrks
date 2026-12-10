import type { AgencyRole } from "@/lib/admin/auth";
import { AdminShellClient } from "./AdminShellClient";

type AdminShellProps = {
  role: AgencyRole;
  displayName: string | null;
  email: string | null;
  showPreviewBadge: boolean;
  children: React.ReactNode;
};

export function AdminShell({ role, displayName, email, showPreviewBadge, children }: AdminShellProps) {
  return (
    <AdminShellClient
      role={role}
      canEdit={role === "admin"}
      displayName={displayName}
      email={email}
      showPreviewBadge={showPreviewBadge}
    >
      {children}
    </AdminShellClient>
  );
}