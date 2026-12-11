import type { ProfessionalModuleResult } from "./types";
import { labelProfessionalModule, labelModuleRunStatus, labelTrackingStatus } from "./display-labels";
import type { DetectionStatus } from "@/lib/tracking-tags/types";

export type ExecutiveSummaryBlocks = {
  ok: string[];
  needsAction: string[];
  needsReview: string[];
  limitations: string[];
  recommendations: string[];
};

function trackingCounts(payload: Record<string, unknown>) {
  const systems =
    (payload.systems as { status: DetectionStatus }[] | undefined) ?? [];
  const checked = systems.length;
  const detected = systems.filter((s) => s.status === "detected").length;
  const partial = systems.filter((s) => s.status === "partial").length;
  const notFound = systems.filter((s) => s.status === "not_found").length;
  const unverified = systems.filter((s) => s.status === "unverified").length;
  const fromSummary =
    typeof payload.summaryChecked === "number"
      ? {
          checked: payload.summaryChecked as number,
          detected: payload.summaryDetected as number,
          partial: payload.summaryPartial as number,
          notFound: payload.summaryNotInScan as number,
          unverified: payload.summaryUnverified as number,
        }
      : null;
  return fromSummary ?? { checked, detected, partial, notFound, unverified };
}

export function buildExecutiveSummaryBlocks(modules: ProfessionalModuleResult[]): ExecutiveSummaryBlocks {
  const ok: string[] = [];
  const needsAction: string[] = [];
  const needsReview: string[] = [];
  const limitations: string[] = [];
  const recommendations: string[] = [];

  for (const m of modules) {
    const name = labelProfessionalModule(m.moduleId);
    const statusHe = labelModuleRunStatus(m.status);

    if (m.moduleId === "technical_seo" && m.status === "completed") {
      const score = (m.payload.auditScore as { score?: number } | undefined)?.score;
      const pages = m.payload.pagesScanned ?? m.payload.scannedPages;
      const pageCount = Array.isArray(pages)
        ? pages.length
        : typeof pages === "number"
          ? pages
          : null;
      const findings = (m.payload.findings as unknown[] | undefined)?.length ?? 0;
      if (findings === 0) {
        ok.push(
          `SEO טכני: במדגם שנסרק${pageCount != null ? ` (${pageCount} עמודים)` : ""} לא אותרו ממצאי עדיפות גבוהה${
            score != null ? ` (ציון מנוע ${score} — לפי המדגם בלבד)` : ""
          }.`,
        );
      } else {
        needsAction.push(`SEO טכני: אותרו ${findings} ממצאים שדורשים טיפול במדגם שנבדק.`);
      }
      if (score === 100 && findings > 0) {
        needsReview.push(
          "ציון SEO 100 אינו אומר שאין בעיות — יש ממצאים פתוחים; הציון מבוסס על מדדי המנוע והמדגם.",
        );
      }
    }

    if (m.moduleId === "tracking_tags" && m.status === "completed") {
      const c = trackingCounts(m.payload);
      needsReview.push(
        `מערכות מדידה: נבדקו ${c.checked} מערכות · זוהו במלואן ${c.detected} · חלקית ${c.partial} · לא בסריקה ${c.notFound} · לא ניתן לאמת ${c.unverified}.`,
      );
      if (c.detected + c.partial === 0) {
        needsReview.push(
          "לא זוהו תגים ב-HTML שנסרק — ייתכן טעינה דרך GTM, לאחר הסכמה או ב-JavaScript שלא נכלל במדגם.",
        );
      } else if (c.partial > 0 || c.notFound > 0) {
        needsAction.push("יש מערכות שלא זוהו במלואן — מומלץ אימות ידני בדפדפן (תג Assistant / Network).");
      }
      if (c.detected > 0) {
        ok.push(`זוהו במלואן ${c.detected} מערכות מדידה בקוד שנסרק.`);
      }
    }

    if (m.moduleId === "lead_readiness" && m.status === "completed") {
      const score = m.payload.readinessScore;
      const issues = (m.payload.issues as unknown[] | undefined)?.length ?? 0;
      if (issues === 0) {
        ok.push(
          `מוכנות לפניות: ציון ${score ?? "לא זמין"} — לא אותרו חסרים בולטים בערוצי קשר במדגם (לא בדיקת שליחת טופס בפועל).`,
        );
      } else {
        needsAction.push(`מוכנות לפניות: ${issues} ממצאים בערוצי קשר או נגישות.`);
      }
      const unverified = (m.payload.unverifiedChecks as unknown[] | undefined)?.length ?? 0;
      if (unverified > 0) {
        needsReview.push(`${unverified} בדיקות לא ניתן לאמת אוטומטית (למשל שליחת טופס או וואטסאפ פעיל).`);
      }
    }

    if (m.moduleId === "pagespeed" && (m.status === "completed" || m.status === "partial")) {
      ok.push("ביצועים: ציוני PageSpeed נאספו מהספק (מדידת מעבדה / CrUX לפי זמינות).");
    }

    if (m.status === "failed" || m.status === "blocked_by_budget") {
      needsAction.push(`${name}: ${statusHe} — ${m.summary}`);
    }

    for (const lim of m.limitations ?? []) {
      if (lim.trim()) limitations.push(lim.trim());
    }
  }

  const uniqueLimits = [...new Set(limitations)].slice(0, 12);
  if (!ok.length && modules.some((m) => m.status === "completed")) {
    ok.push("המודולים שנבחרו הושלמו — עברו לפירוט בטאבים.");
  }

  if (needsAction.length === 0 && needsReview.length === 0 && ok.length > 0) {
    recommendations.push("לשמור על המצב הקיים וביצוע בדיקה חוזרת לאחר שינויים משמעותיים באתר.");
  } else {
    recommendations.push("לתעדף ממצאים ב״דורש טיפול״, ולאמת ידנית פריטים ב״בדיקה נוספת״ לפני שינוי חשבונות מודעות.");
  }

  return {
    ok,
    needsAction,
    needsReview,
    limitations: uniqueLimits,
    recommendations,
  };
}

export function formatExecutiveSummaryParagraph(blocks: ExecutiveSummaryBlocks): string {
  const parts: string[] = [];
  if (blocks.ok.length) parts.push(`תקין: ${blocks.ok.join(" ")}`);
  if (blocks.needsAction.length) parts.push(`לטיפול: ${blocks.needsAction.join(" ")}`);
  if (blocks.needsReview.length) parts.push(`לבדיקה נוספת: ${blocks.needsReview.join(" ")}`);
  return parts.join("\n\n").trim() || "סיכום יתעדכן לאחר השלמת המודולים.";
}