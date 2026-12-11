import type { GoogleVisibilitySettings } from "./google-visibility-config";

/** Server-side caps for the first live production test (opt-in via env). */
export function professionalGoogleVisibilityFirstRunGuardEnabled(): boolean {
  const v = process.env.PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIRST_RUN_GUARD?.trim().toLowerCase();
  return v === "1" || v === "true";
}

export const GOOGLE_VISIBILITY_FIRST_RUN_MAX_PHRASES = 1;
export const GOOGLE_VISIBILITY_FIRST_RUN_MAX_DEPTH = 20;

export type GoogleVisibilityActivationViolation =
  | "first_run_guard_phrases"
  | "first_run_guard_depth"
  | "first_run_guard_devices"
  | "first_run_guard_market";

export function violationsForGoogleVisibilityActivation(
  settings: GoogleVisibilitySettings,
): GoogleVisibilityActivationViolation[] {
  if (!professionalGoogleVisibilityFirstRunGuardEnabled()) return [];
  const out: GoogleVisibilityActivationViolation[] = [];
  if (settings.approvedKeywords.length > GOOGLE_VISIBILITY_FIRST_RUN_MAX_PHRASES) {
    out.push("first_run_guard_phrases");
  }
  if (settings.depth > GOOGLE_VISIBILITY_FIRST_RUN_MAX_DEPTH) {
    out.push("first_run_guard_depth");
  }
  if (settings.devices.length > 1) {
    out.push("first_run_guard_devices");
  }
  if (settings.countryCode !== "IL" || settings.searchLanguageCode !== "he") {
    out.push("first_run_guard_market");
  }
  return out;
}

export function hebrewMessageForActivationViolation(code: GoogleVisibilityActivationViolation): string {
  switch (code) {
    case "first_run_guard_phrases":
      return `מגבלת הפעלה ראשונה: עד ${GOOGLE_VISIBILITY_FIRST_RUN_MAX_PHRASES} ביטוי.`;
    case "first_run_guard_depth":
      return `מגבלת הפעלה ראשונה: עומק עד ${GOOGLE_VISIBILITY_FIRST_RUN_MAX_DEPTH}.`;
    case "first_run_guard_devices":
      return "מגבלת הפעלה ראשונה: מכשיר אחד בלבד.";
    case "first_run_guard_market":
      return "מגבלת הפעלה ראשונה: ישראל + עברית בלבד.";
    default:
      return "מגבלת הפעלה ראשונה חוסמת את הבקשה.";
  }
}