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

const STATUS_BAR_CLASS: Record<AgencyLeadStatus, string> = {
  new: "admin-bar-chart__fill--status-new",
  in_progress: "admin-bar-chart__fill--status-progress",
  contacted: "admin-bar-chart__fill--status-contacted",
  proposal_sent: "admin-bar-chart__fill--status-proposal",
  won: "admin-bar-chart__fill--status-won",
  not_relevant: "admin-bar-chart__fill--status-muted",
};

export function adminLeadStatusBarClass(status: string): string {
  return STATUS_BAR_CLASS[status as AgencyLeadStatus] ?? "admin-bar-chart__fill--status-muted";
}