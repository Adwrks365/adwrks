export type AdminSaveErrorCode =
  | "csrf"
  | "forbidden"
  | "unauthorized"
  | "validation"
  | "not_found"
  | "server"
  | "network";

export function adminSaveErrorMessage(status: number, code?: string): string {
  if (code === "csrf") return "לא ניתן לאמת את הבקשה. רעננו את העמוד ונסו שוב.";
  if (status === 401 || code === "unauthorized") return "תוקף ההתחברות פג. התחברו מחדש.";
  if (status === 403 || code === "forbidden") return "אין הרשאה לבצע פעולה זו.";
  if (status === 400 || code === "validation") return "הנתונים שנשלחו אינם תקינים.";
  if (status === 404 || code === "not_found") return "הפנייה לא נמצאה בסביבה זו.";
  if (status >= 500 || code === "server") return "לא ניתן לשמור כרגע. נסו שוב בעוד רגע.";
  if (code === "network" || status === 0) return "בעיית תקשורת. בדקו את החיבור ונסו שוב.";
  return "שמירה נכשלה. נסו שוב.";
}

export const ADMIN_SAVE_TOAST = {
  saving: "שומר...",
  success: "השינויים נשמרו בהצלחה.",
  network: "בעיית תקשורת. בדקו את החיבור ונסו שוב.",
} as const;