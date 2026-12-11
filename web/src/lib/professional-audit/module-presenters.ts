import type { ProfessionalModuleResult } from "./types";
import { summarizeGoogleVisibilityKpis, type GoogleVisibilityPhraseRow } from "./google-visibility-serp";
import type { DetectionStatus } from "@/lib/tracking-tags/types";
import { labelLeadChannel, labelModuleRunStatus, labelProfessionalModule } from "./display-labels";
import { leadFindingsFromPayload } from "./format-display";
import { pageSpeedKpiForClient, pageSpeedRunsFromPayload } from "./pagespeed-presenter";

export type TrackingCountSnapshot = {
  checked: number;
  detected: number;
  partial: number;
  notInScan: number;
  unverified: number;
  identified: number;
};

/** Always derived from structured `systems[]` — never from legacy `m.summary` text. */
export function deriveTrackingCounts(payload: Record<string, unknown>): TrackingCountSnapshot {
  const systems = (payload.systems as { status: DetectionStatus }[] | undefined) ?? [];
  const detected = systems.filter((s) => s.status === "detected").length;
  const partial = systems.filter((s) => s.status === "partial").length;
  const notInScan = systems.filter((s) => s.status === "not_found").length;
  const unverified = systems.filter((s) => s.status === "unverified").length;
  const checked = systems.length;
  return {
    checked,
    detected,
    partial,
    notInScan,
    unverified,
    identified: detected + partial,
  };
}

export function trackingCountsLineHe(c: TrackingCountSnapshot): string {
  return `נבדקו ${c.checked} מערכות · זוהו במלואן ${c.detected} · חלקית ${c.partial} · לא בסריקה ${c.notInScan}`;
}

export function trackingKpiHeadline(c: TrackingCountSnapshot): string {
  if (c.detected > 0 || c.partial > 0) return `${c.detected} מלא · ${c.partial} חלקי`;
  return "0";
}

export function trackingKpiSublineHe(c: TrackingCountSnapshot): string {
  return `מתוך ${c.checked} שנבדקו (מלא ${c.detected} · חלקי ${c.partial})`;
}

export type ModuleKpi = {
  moduleId: string;
  titleHe: string;
  headline: string;
  sublineHe: string;
  statusHe: string;
};

export function kpiForModule(m: ProfessionalModuleResult): ModuleKpi {
  const titleHe = labelProfessionalModule(m.moduleId);
  const statusHe = labelModuleRunStatus(m.status);
  const p = m.payload;

  if (m.moduleId === "technical_seo") {
    const score = (p.auditScore as { score?: number } | undefined)?.score;
    const pages =
      typeof p.pagesScanned === "number"
        ? p.pagesScanned
        : Array.isArray(p.scannedPages)
          ? p.scannedPages.length
          : null;
    return {
      moduleId: m.moduleId,
      titleHe,
      headline: score != null ? String(score) : "—",
      sublineHe: pages != null ? `ציון במדגם · ${pages} עמודים` : "ציון במדגם",
      statusHe,
    };
  }

  if (m.moduleId === "tracking_tags") {
    const c = deriveTrackingCounts(p);
    return {
      moduleId: m.moduleId,
      titleHe,
      headline: trackingKpiHeadline(c),
      sublineHe: trackingKpiSublineHe(c),
      statusHe,
    };
  }

  if (m.moduleId === "lead_readiness") {
    const channels = (p.channels as string[]) ?? [];
    const score = p.readinessScore;
    const labels = channels.slice(0, 4).map((ch) => labelLeadChannel(ch));
    return {
      moduleId: m.moduleId,
      titleHe,
      headline: score != null ? String(score) : "—",
      sublineHe:
        labels.length > 0
          ? `ציון במדגם · ערוצים: ${labels.join(", ")}`
          : "ציון במדגם · לא אומתה שליחת טופס",
      statusHe,
    };
  }

  if (m.moduleId === "pagespeed") {
    const runs = pageSpeedRunsFromPayload(p);
    const kpi = pageSpeedKpiForClient(runs);
    return {
      moduleId: m.moduleId,
      titleHe,
      headline: kpi.headline,
      sublineHe: kpi.sublineHe,
      statusHe,
    };
  }

  if (m.moduleId === "google_visibility") {
    const rows = (p.rows as GoogleVisibilityPhraseRow[] | undefined) ?? [];
    const kpis =
      (p.kpis as ReturnType<typeof summarizeGoogleVisibilityKpis> | undefined) ??
      (rows.length ? summarizeGoogleVisibilityKpis(rows) : { tested: 0, found: 0, top10: 0, notInRange: 0 });
    return {
      moduleId: m.moduleId,
      titleHe,
      headline: `${kpis.found}/${kpis.tested}`,
      sublineHe: `נמצאו · בעשירייה ${kpis.top10} · לא בטווח ${kpis.notInRange}`,
      statusHe,
    };
  }

  return {
    moduleId: m.moduleId,
    titleHe,
    headline: statusHe,
    sublineHe: presentationSummaryForModule(m).slice(0, 72),
    statusHe,
  };
}

/** User-facing one-liner; ignores erroneous stored `m.summary` for tracking. */
export function presentationSummaryForModule(m: ProfessionalModuleResult): string {
  const p = m.payload;
  if (m.moduleId === "tracking_tags") {
    return trackingCountsLineHe(deriveTrackingCounts(p));
  }
  if (m.moduleId === "technical_seo") {
    const pages =
      typeof p.pagesScanned === "number"
        ? p.pagesScanned
        : Array.isArray(p.scannedPages)
          ? p.scannedPages.length
          : null;
    const score = (p.auditScore as { score?: number } | undefined)?.score;
    return `SEO טכני במדגם${pages != null ? ` · ${pages} עמודים` : ""}${score != null ? ` · ציון ${score}` : ""}`;
  }
  if (m.moduleId === "lead_readiness") {
    return `ציון מוכנות ${p.readinessScore ?? "לא זמין"} (מדגם — לא אימות המרות)`;
  }
  if (m.moduleId === "google_visibility") {
    const rows = (p.rows as GoogleVisibilityPhraseRow[] | undefined) ?? [];
    const kpis = rows.length ? summarizeGoogleVisibilityKpis(rows) : null;
    return kpis
      ? `נראות בגוגל · ${kpis.found} מתוך ${kpis.tested} ביטויים עם מיקום אורגני`
      : m.summary;
  }
  const raw = m.summary?.trim();
  if (raw && !/^זוהו \d+ מערכות מדידה$/i.test(raw)) return raw;
  return labelModuleRunStatus(m.status);
}

export function collectAllLimitations(modules: ProfessionalModuleResult[]): string[] {
  const lines: string[] = [];
  for (const m of modules) {
    for (const lim of m.limitations ?? []) {
      if (lim.trim()) lines.push(lim.trim());
    }
  }
  return [...new Set(lines)];
}

export function keyFindingsFromModules(modules: ProfessionalModuleResult[]): string[] {
  const out: string[] = [];
  for (const m of modules) {
    if (m.moduleId === "lead_readiness") {
      for (const f of leadFindingsFromPayload(m.payload.issues)) {
        out.push(`${f.titleHe}${f.detailHe ? ` — ${f.detailHe}` : ""}`);
      }
    }
    if (m.moduleId === "technical_seo") {
      const findings = (m.payload.findings as { observation?: string }[] | undefined) ?? [];
      for (const f of findings.slice(0, 3)) {
        if (f.observation) out.push(f.observation);
      }
    }
  }
  return out.slice(0, 8);
}