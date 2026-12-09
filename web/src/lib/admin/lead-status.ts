export const AGENCY_LEAD_STATUSES = [
  "new",
  "in_progress",
  "contacted",
  "proposal_sent",
  "won",
  "not_relevant",
] as const;

export type AgencyLeadStatus = (typeof AGENCY_LEAD_STATUSES)[number];

export const AGENCY_LEAD_STATUS_LABELS: Record<AgencyLeadStatus, string> = {
  new: "חדש",
  in_progress: "בטיפול",
  contacted: "נוצר קשר",
  proposal_sent: "נשלחה הצעת מחיר",
  won: "נסגר בהצלחה",
  not_relevant: "לא רלוונטי",
};

export function isAgencyLeadStatus(value: string): value is AgencyLeadStatus {
  return (AGENCY_LEAD_STATUSES as readonly string[]).includes(value);
}