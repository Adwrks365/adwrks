/** Preview vs production row isolation for agency_leads / agency_check_runs (env + app filter). */
export type AgencyDataLane = "prod" | "preview";

export function getAgencyDataLane(): AgencyDataLane {
  const raw = process.env.AGENCY_DATA_LANE?.trim().toLowerCase();
  if (raw === "preview" || raw === "qa") return "preview";
  return "prod";
}