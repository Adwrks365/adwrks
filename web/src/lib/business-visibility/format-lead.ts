import type { BusinessVisibilityReport } from "./types";
import { organicRowState } from "@/lib/search-visibility/organic-row-label";
import { servicesForDisplay } from "./service-phrases";

export function formatBusinessVisibilityLead(report: BusinessVisibilityReport): string {
  const lines: string[] = [
    "=== בדיקת נראות לעסק ===",
    `דומיין: ${report.profile.domain}`,
    `שם עסק: ${report.profile.businessName ?? "—"}`,
    `מה העסק מציע: ${servicesForDisplay(report.profile.offerings).join(", ") || "—"}`,
    `שוק שנבדק: ${report.profile.targetMarket.label}`,
    report.googlePhrasesChecked.length
      ? `ביטויי חיפוש: ${report.googlePhrasesChecked.join(" · ")}`
      : "",
    "",
    `תובנה מרכזית: ${report.primaryInsight.headline}`,
    report.primaryInsight.detail,
    "",
    `גילוי AI: ${report.aiDiscovery.headline}`,
    `זיהוי לפי שם: ${report.aiBrand.headline}`,
  ];

  if (report.googleSearch) {
    lines.push("", "גוגל (אורגני + סקירת AI):");
    for (const row of report.googleSearch.rows) {
      const state = organicRowState(row);
      const organic =
        state === "found"
          ? `מקום ${row.organicPosition}`
          : state === "unverified"
            ? "לא ניתן לאמת (קישורי הפניה)"
            : state === "missing"
              ? "לא התקבלה תוצאה"
              : `לא ב־${row.organicDepthChecked} תוצאות`;
      lines.push(`- ${row.query} | אורגני: ${organic} | AI: ${row.aiStatus}`);
    }
  }

  if (report.recommendations.length) {
    lines.push("", "המלצות:");
    for (const rec of report.recommendations) {
      lines.push(`• ${rec.title}: ${rec.action}`);
    }
  }

  lines.push("", `כיסוי פרופילים: ${report.profilesCoverageNote}`);
  if (report.nameConfusionNote) lines.push(`בלבול שמות: ${report.nameConfusionNote}`);

  for (const row of report.aiQueries) {
    if (row.citations.length) {
      lines.push("", `מקורות ${row.id}:`);
      for (const c of row.citations.slice(0, 4)) lines.push(`- ${c.url}`);
    }
  }

  if (report.isDemoData) lines.push("", "[נתוני דמו — לא נבדק מול ספק חי]");

  return lines.join("\n");
}