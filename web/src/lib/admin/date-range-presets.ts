/** Date inputs for dashboard filters (local calendar dates, UTC-safe slice). */

export type DashboardDatePreset = "today" | "7d" | "30d" | "month" | "custom";

export function formatDateInputLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function startOfTodayLocal(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function rangeForPreset(preset: Exclude<DashboardDatePreset, "custom">): { from: string; to: string } {
  const to = startOfTodayLocal();
  const from = new Date(to);
  switch (preset) {
    case "today":
      break;
    case "7d":
      from.setDate(from.getDate() - 6);
      break;
    case "30d":
      from.setDate(from.getDate() - 29);
      break;
    case "month":
      from.setDate(1);
      break;
    default:
      break;
  }
  return { from: formatDateInputLocal(from), to: formatDateInputLocal(to) };
}

export const DEFAULT_DASHBOARD_PRESET: Exclude<DashboardDatePreset, "custom"> = "30d";