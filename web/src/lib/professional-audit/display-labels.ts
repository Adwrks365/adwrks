import type { ProfessionalAuditModuleId, ProfessionalModuleRunStatus } from "./types";
import type { ScoreConfidence } from "@/lib/lead-readiness/score";
import type { LeadChannelId } from "@/lib/lead-readiness/types";
import type { DetectionStatus, TrackingSystemId } from "@/lib/tracking-tags/types";
import { TRACKING_SYSTEM_META } from "@/lib/tracking-tags/system-meta";
import type { SiteKind } from "@/lib/site-check/site-kind";
import type { ScanPageStatus } from "@/lib/site-check/types";

/** Central Hebrew labels for professional audit UI (DB/API values stay English). */

export const PROFESSIONAL_MODULE_LABEL_HE: Record<ProfessionalAuditModuleId, string> = {
  technical_seo: "SEO טכני",
  pagespeed: "ביצועים ומהירות",
  tracking_tags: "מערכות מדידה ופרסום",
  lead_readiness: "מוכנות לקבלת פניות",
  google_visibility: "נראות בגוגל",
  ai_visibility: "נראות במנועי AI",
};

export function labelProfessionalModule(id: string): string {
  return PROFESSIONAL_MODULE_LABEL_HE[id as ProfessionalAuditModuleId] ?? "מודול בדיקה";
}

export const RUN_STATUS_LABEL_HE: Record<string, string> = {
  completed: "הבדיקה הושלמה",
  pending: "ממתין לבדיקה",
  running: "בבדיקה",
  partial: "הושלם חלקית",
  failed: "הבדיקה נכשלה",
  cancelled: "בוטל",
  queued: "בתור",
  skipped: "דולג",
  blocked_by_budget: "חסום בתקציב",
};

export function labelRunStatus(status: string): string {
  return RUN_STATUS_LABEL_HE[status] ?? "סטטוס לא ידוע";
}

export const MODULE_RUN_STATUS_LABEL_HE: Record<ProfessionalModuleRunStatus, string> = {
  queued: "ממתין",
  running: "רץ כעת",
  completed: "הושלם",
  partial: "חלקי",
  failed: "נכשל",
  skipped: "דולג",
  cancelled: "בוטל",
  blocked_by_budget: "חסום בתקציב",
};

export function labelModuleRunStatus(status: string): string {
  return MODULE_RUN_STATUS_LABEL_HE[status as ProfessionalModuleRunStatus] ?? labelRunStatus(status);
}

export const DATA_SOURCE_LABEL_HE: Record<string, string> = {
  live: "נתונים אמיתיים",
  cached: "מטמון מקצועי",
  mixed: "חלק ממטמון",
  mock: "נתוני הדגמה",
  unavailable: "לא זמין",
  blocked_by_budget: "חסום בתקציב",
  preview: "סביבת בדיקות",
};

export function labelDataSource(label: string | undefined): string {
  if (!label) return "—";
  return DATA_SOURCE_LABEL_HE[label] ?? "מקור נתונים";
}

export const DATA_LANE_LABEL_HE: Record<string, string> = {
  preview: "סביבת בדיקות",
  prod: "פרודקשן",
};

export function labelDataLane(lane: string | undefined): string {
  if (!lane) return "—";
  return DATA_LANE_LABEL_HE[lane] ?? lane;
}

export const MODULE_AVAILABILITY_LABEL_HE: Record<string, string> = {
  available: "זמין",
  mock_only: "מצב הדגמה",
  blocked_provider: "בתשלום — לא מאושר",
  provider_config_missing: "לא זמין — נדרש מפתח API",
  blocked_budget: "חסום בתקציב",
  coming_soon: "בקרוב",
};

export function labelModuleAvailability(avail: string, moduleId?: string): string {
  if (moduleId === "pagespeed" && avail === "provider_config_missing") {
    return "לא זמין כרגע — נדרשת הגדרת מפתח API";
  }
  if (moduleId === "pagespeed" && avail === "available") {
    return "חינם בכפוף למכסה";
  }
  return MODULE_AVAILABILITY_LABEL_HE[avail] ?? avail;
}

export const TRACKING_STATUS_LABEL_HE: Record<DetectionStatus, string> = {
  detected: "זוהה",
  partial: "זוהה חלקית",
  not_found: "לא זוהה בסריקה",
  unverified: "לא ניתן לאמת",
};

export function labelTrackingSystem(id: string): string {
  const meta = TRACKING_SYSTEM_META[id as TrackingSystemId];
  return meta?.nameHe ?? id;
}

export function labelTrackingStatus(status: string): string {
  return TRACKING_STATUS_LABEL_HE[status as DetectionStatus] ?? "לא ידוע";
}

export const LEAD_CHANNEL_LABEL_HE: Record<LeadChannelId, string> = {
  tel: "טלפון",
  whatsapp: "וואטסאפ",
  email: "דואר אלקטרוני",
  form: "טופס פנייה",
  contact_page: "עמוד יצירת קשר",
  cta: "כפתורי הנעה לפעולה",
  purchase_path: "נתיב רכישה",
};

export function labelLeadChannel(id: string): string {
  return LEAD_CHANNEL_LABEL_HE[id as LeadChannelId] ?? id.replace(/_/g, " ");
}

export const SCORE_CONFIDENCE_LABEL_HE: Record<ScoreConfidence, string> = {
  high: "רמת ודאות גבוהה",
  limited: "רמת ודאות מוגבלת",
};

export function labelScoreConfidence(c: string | undefined): string {
  if (!c) return "";
  return SCORE_CONFIDENCE_LABEL_HE[c as ScoreConfidence] ?? c;
}

export const SITE_KIND_LABEL_HE: Record<SiteKind, string> = {
  landing: "דף נחיתה",
  store: "חנות אונליין",
  service: "אתר תדמית ושירותים",
  general: "אתר כללי",
};

export function labelSiteKind(kind: string | undefined): string {
  if (!kind) return "—";
  return SITE_KIND_LABEL_HE[kind as SiteKind] ?? kind;
}

export const PAGE_SCAN_STATUS_LABEL_HE: Record<ScanPageStatus, string> = {
  ok: "תקין",
  failed: "בעיה בטעינה",
  thin: "מעט תוכן",
};

export function labelPageScanStatus(status: string): string {
  return PAGE_SCAN_STATUS_LABEL_HE[status as ScanPageStatus] ?? status;
}

const SNAKE_CASE = /^[a-z][a-z0-9]*(_[a-z0-9]+)+$/;

/** Avoid showing raw enums / snake_case in UI. */
export function formatUserFacingValue(value: unknown): string {
  if (value == null) return "לא זמין";
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return "לא זמין";
    if (RUN_STATUS_LABEL_HE[trimmed]) return RUN_STATUS_LABEL_HE[trimmed];
    if (DATA_SOURCE_LABEL_HE[trimmed]) return DATA_SOURCE_LABEL_HE[trimmed];
    if (SNAKE_CASE.test(trimmed)) {
      const known =
        PROFESSIONAL_MODULE_LABEL_HE[trimmed as ProfessionalAuditModuleId] ??
        RUN_STATUS_LABEL_HE[trimmed] ??
        MODULE_AVAILABILITY_LABEL_HE[trimmed] ??
        DATA_SOURCE_LABEL_HE[trimmed] ??
        TRACKING_STATUS_LABEL_HE[trimmed as DetectionStatus];
      return known ?? trimmed.replace(/_/g, " ");
    }
    return trimmed;
  }
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    return value.map((item) => formatUserFacingValue(item)).join(" · ");
  }
  if (typeof value === "object") {
    const o = value as Record<string, unknown>;
    if (typeof o.titleHe === "string") {
      const detail = typeof o.detailHe === "string" ? o.detailHe : "";
      return detail ? `${o.titleHe} — ${detail}` : o.titleHe;
    }
    if (typeof o.detailHe === "string") return o.detailHe;
    return "פריט בדיקה (לא ניתן להציג בפורמט ישן)";
  }
  return String(value);
}