/** UI helpers — mode must come from Admin API, never from process.env in the browser. */

export type ShareStoreMode = "sql" | "file-mock" | "disabled";

export type ShareStoreModeState = ShareStoreMode | "loading" | "unknown";

export function parseShareStoreModeFromApi(value: unknown): ShareStoreModeState {
  if (value === "sql" || value === "file-mock" || value === "disabled") return value;
  return "unknown";
}

export function shareCapabilityLabelHe(mode: ShareStoreModeState): string {
  switch (mode) {
    case "loading":
      return "בודק זמינות שיתוף בשרת…";
    case "sql":
      return "פעיל (קישורים מאובטחים במסד)";
    case "file-mock":
      return "QA mock (קובץ מקומי)";
    case "disabled":
      return "כבוי בשרת — הגדירו PROFESSIONAL_AUDIT_REPORT_SHARE_SQL=1 ב-Vercel Production ופרסמו מחדש";
    default:
      return "לא התקבל מצב שיתוף מהשרת — רעננו או פנו לתמיכה";
  }
}

export function shareCreateErrorMessageHe(code?: string, fallback?: string): string {
  switch (code) {
    case "share_store_disabled":
      return "שיתוף לא מופעל בשרת. ודאו PROFESSIONAL_AUDIT_REPORT_SHARE_SQL=1 ב-Production (לא ב-Preview בלבד) ופרסמו deployment חדש.";
    case "not_found":
      return "הבדיקה לא נמצאה.";
    case "csrf":
      return "פג תוקף הפעלה — רעננו את הדף והתחברו מחדש.";
    default:
      return fallback ?? "יצירת קישור שיתוף נכשלה.";
  }
}

export function isShareActionsDisabled(mode: ShareStoreModeState, busy: boolean): boolean {
  return busy || mode === "disabled" || mode === "loading" || mode === "unknown";
}