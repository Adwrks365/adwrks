import type { ProfessionalAuditInput } from "./types";
import type { GoogleVisibilitySettings } from "./google-visibility-config";
import { normalizeGoogleVisibilitySettings } from "./google-visibility-config";
import {
  type GoogleVisibilityPhraseRow,
  summarizeGoogleVisibilityKpis,
} from "./google-visibility-serp";
import type { ProfessionalModuleResult } from "./types";

export type GoogleVisibilityFixtureId =
  | "rank_1"
  | "top10"
  | "beyond_top10"
  | "not_found"
  | "multi_page"
  | "ai_overview"
  | "partial"
  | "api_error";

function rowTemplate(
  query: string,
  device: "mobile" | "desktop",
  patch: Partial<GoogleVisibilityPhraseRow>,
): GoogleVisibilityPhraseRow {
  return {
    query,
    device,
    organicPosition: null,
    organicUrl: null,
    organicPageNumber: null,
    organicDepthChecked: 20,
    organicDepthRequested: 100,
    notFoundInRange: true,
    aiStatus: "not_shown",
    aiCitationUrl: null,
    partialError: null,
    topCompetitors: [
      { kind: "organic", position: 1, domain: "competitor-a.co.il", url: "https://competitor-a.co.il/", title: null },
      { kind: "organic", position: 2, domain: "competitor-b.co.il", url: "https://competitor-b.co.il/", title: null },
    ],
    paidResultsSeen: 0,
    mapsResultsSeen: 0,
    checkedAt: "2026-12-11T10:00:00.000Z",
    ...patch,
  };
}

export function buildGoogleVisibilityFixtureRows(
  settings: GoogleVisibilitySettings,
  scenario: GoogleVisibilityFixtureId,
  domain: string,
  homeUrl: string,
): GoogleVisibilityPhraseRow[] {
  const q = settings.approvedKeywords[0] ?? "דוגמה";
  const device = settings.devices[0] ?? "mobile";

  switch (scenario) {
    case "rank_1":
      return [
        rowTemplate(q, device, {
          organicPosition: 1,
          organicUrl: homeUrl,
          organicPageNumber: 1,
          notFoundInRange: false,
        }),
      ];
    case "top10":
      return [
        rowTemplate(q, device, {
          organicPosition: 4,
          organicUrl: `${homeUrl}services/`,
          organicPageNumber: 1,
          notFoundInRange: false,
        }),
      ];
    case "beyond_top10":
      return [
        rowTemplate(q, device, {
          organicPosition: 14,
          organicUrl: `${homeUrl}blog/post/`,
          organicPageNumber: 2,
          notFoundInRange: false,
        }),
      ];
    case "not_found":
      return [rowTemplate(q, device, { notFoundInRange: true })];
    case "multi_page":
      return settings.approvedKeywords.slice(0, 3).map((query, i) =>
        rowTemplate(query, device, {
          organicPosition: i === 0 ? 1 : i === 1 ? 8 : null,
          organicUrl: i < 2 ? homeUrl : null,
          notFoundInRange: i >= 2,
        }),
      );
    case "ai_overview":
      return [
        rowTemplate(q, device, {
          organicPosition: 6,
          organicUrl: homeUrl,
          notFoundInRange: false,
          aiStatus: "shown_site_cited",
          aiCitationUrl: homeUrl,
        }),
      ];
    case "partial":
      return [
        rowTemplate(q, device, {
          partialError: "provider_timeout",
          organicDepthChecked: 0,
        }),
      ];
    case "api_error":
      return [
        rowTemplate(q, device, {
          partialError: "provider_error",
          topCompetitors: [],
        }),
      ];
    default:
      return [rowTemplate(q, device, { notFoundInRange: true })];
  }
}

export function buildGoogleVisibilityFixtureModule(
  input: ProfessionalAuditInput,
  scenario: GoogleVisibilityFixtureId = "top10",
): ProfessionalModuleResult {
  const settings = normalizeGoogleVisibilitySettings({
    approvedKeywords: input.googleVisibility?.approvedKeywords ?? ["בדיקת נראות"],
    market: input.market,
    locationLabelFromForm: input.locationLabel,
    ...(input.googleVisibility ?? {}),
  });
  let domain = "example.co.il";
  try {
    domain = new URL(input.websiteUrl).hostname.replace(/^www\./i, "");
  } catch {
    /* keep default */
  }
  const rows = buildGoogleVisibilityFixtureRows(settings, scenario, domain, input.websiteUrl);
  const kpis = summarizeGoogleVisibilityKpis(rows);
  return {
    moduleId: "google_visibility",
    status: rows.some((r) => r.partialError) ? "partial" : "completed",
    provider: "DataForSEO",
    dataSourceLabel: "fixture-b3-1",
    checkedAt: new Date().toISOString(),
    summary: `נבדקו ${kpis.tested} ביטויים · נמצאו ${kpis.found} · בעשירייה ${kpis.top10}`,
    limitations: [
      "תוצאת fixture לבדיקות — לא קריאת DataForSEO חיה.",
      `עומק מבוקש ${settings.depth} · לא מייצג את כל האינדקס של גוגל.`,
      "מודעות ממומנות ומפות אינן נספרות כמיקום אורגני.",
    ],
    payload: {
      settings,
      rows,
      kpis,
      locationReportLabel: settings.locationLabel,
      searchLanguageCode: settings.searchLanguageCode,
      countryCode: settings.countryCode,
      domain,
    },
    costUsdActual: 0,
  };
}