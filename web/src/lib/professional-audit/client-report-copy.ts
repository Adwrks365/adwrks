/** Client-facing copy — no internal scan jargon. */
export function clientFacingLine(raw: string): string {
  let s = raw.trim();
  if (!s) return s;
  const rules: [RegExp, string][] = [
    [/same-origin\s+JS\s+bundle/gi, "קוד JavaScript באתר"],
    [/Field\s+data/gi, "נתוני שדה (CrUX)"],
    [/Lighthouse/gi, "מדידת מעבדה"],
    [/HTTP\s+429/gi, "הגבלת קצב זמנית"],
    [/file\s+size\s+limit/gi, "מגבלת גודל קובץ בסריקה"],
    [/data_lane/gi, "סביבה"],
    [/production/gi, "פרודקשן"],
  ];
  for (const [re, rep] of rules) s = s.replace(re, rep);
  return s;
}

export function professionalAuditPdfFilename(websiteUrl: string, at = new Date()): string {
  let host = "site";
  try {
    host = new URL(websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`).hostname;
  } catch {
    host = websiteUrl.replace(/[^\w.-]+/g, "-").slice(0, 40);
  }
  const date = at.toISOString().slice(0, 10);
  return `ADWRKS-Audit-${host}-${date}.pdf`;
}