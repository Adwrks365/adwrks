import type { AgencyLeadStatus } from "./lead-status";

const STATUS_CLASS: Record<AgencyLeadStatus, string> = {
  new: "admin-pill--status-new",
  in_progress: "admin-pill--status-progress",
  contacted: "admin-pill--status-contacted",
  proposal_sent: "admin-pill--status-proposal",
  won: "admin-pill--status-won",
  not_relevant: "admin-pill--status-muted",
};

export function adminLeadStatusPillClass(status: string): string {
  return STATUS_CLASS[status as AgencyLeadStatus] ?? "admin-pill--status-muted";
}