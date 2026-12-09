import type { AgencyLeadInsert } from "./leads-server";
import { parseMarketingSource } from "./lead-sources";

/** Email-only lead: user requested visibility report by mail (not a quote request). */
export function agencyLeadFromVisibilityReport(input: {
  email: string;
  name?: string | null;
  checkId: string;
  pageUrl?: string;
  pagePath?: string;
}): AgencyLeadInsert {
  const email = input.email.trim();
  const displayName = input.name?.trim() || email.split("@")[0] || "מבקר";

  return {
    fullName: displayName.slice(0, 200),
    phone: "",
    email,
    sourceLabel: "visibility-report-email",
    formId: "visibility-report-email",
    formLabelHe: "בקשה לקבלת דוח נראות במייל",
    toolId: "visibility_check",
    serviceLabelHe: "בדיקת נראות דיגיטלית",
    marketingSource: parseMarketingSource(input.pageUrl),
    pagePath: input.pagePath,
    pageUrl: input.pageUrl,
    locale: input.pagePath?.startsWith("/en/") ? "en" : "he",
    visibilityCheckId: input.checkId,
  };
}