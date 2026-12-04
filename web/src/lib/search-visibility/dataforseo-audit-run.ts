import {
  DATAFORSEO_IL_CITIES,
  DATAFORSEO_IL_COUNTRY_CODE,
  type DataForSeoIlCity,
} from "./data/dataforseo-locations-il";
import { fetchDataForSeoOrganicLiveTask } from "./dataforseo-live-task";
import { buildVisibilityRecommendations } from "@/lib/business-visibility/report-summary";
import { scoreGoogleOrganic } from "@/lib/business-visibility/visibility-summary-scores";
import { organicRowState } from "./organic-row-label";

export const DATAFORSEO_AUDIT_BUDGET_USD = 0.1;

export const SOV_SPA_AUDIT = {
  keyword: "עיסוי ראש עם מים",
  domain: "sov-spa.co.il",
  homeUrl: "https://sov-spa.co.il/",
  /** DataForSEO GET /locations/il (2025-12 sync) — was 1007897 (stale). */
  ramatGanCode: 1008004,
  israelCode: 2376,
} as const;

const WAVE1_EXTRA_NAMES = ["Karmiel", "Carmiel", "כרמיאל", "Netanya", "Herzliya", "Rishon"];

type ApiLocation = {
  location_code: number;
  location_name: string;
  country_iso_code: string;
  location_type: string;
};

export type DataForSeoAuditComparisonRow = {
  scenario: string;
  location: string;
  location_code: number;
  device: "mobile" | "desktop";
  language: string;
  keyword: string;
  resolve_poisoned_results: boolean;
  se_domain_requested: string | null;
  se_domain_returned: string | null;
  organic_rank: number | null;
  organic_url: string | null;
  organic_depth_checked: number;
  organic_row_state: string;
  ai_status: string;
  ai_citation_url: string | null;
  google_score_label: string;
  seo_push_recommendation: boolean;
  organic_results_from_web: string;
  gl_check_url: string | null;
  cost_usd: number | null;
  task_id: string | null;
  partial_error: string | null;
  check_url: string | null;
};

export type DataForSeoAuditResult = {
  ok: true;
  ranAt: string;
  spentUsd: number;
  budgetUsdMax: number;
  locations: {
    apiCostUsd: number;
    country: { code: number; name: string } | null;
    cityCount: number;
    curatedIssueCount: number;
    curatedIssues: Array<{ code: number; issue: string; detail?: string }>;
    suggestedNewCities: DataForSeoIlCity[];
    snapshot: {
      source: string;
      syncedAt: string;
      countryCode: number | null;
      cities: Array<{ code: number; nameEn: string; fullName: string }>;
    };
  };
  comparisonRows: DataForSeoAuditComparisonRow[];
  recommendations: {
    defaultForAllBusinesses: string[];
  };
};

function dataForSeoBasicAuth(): string {
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  if (!login || !password) {
    throw new Error("missing_dataforseo_credentials");
  }
  return Buffer.from(`${login}:${password}`).toString("base64");
}

function glFromCheckUrl(checkUrl: string | null): string | null {
  if (!checkUrl) return null;
  try {
    return new URL(checkUrl).searchParams.get("gl");
  } catch {
    return null;
  }
}

function fromWebSummary(trace: { topOrganic?: Array<{ fromWeb?: boolean }> } | undefined) {
  const top = trace?.topOrganic ?? [];
  return { total: top.length, fromWeb: top.filter((r) => r.fromWeb).length };
}

function heNameForDiscovered(nameEn: string): string {
  const map: Record<string, string> = {
    karmiel: "כרמיאל",
    netanya: "נתניה",
    herzliya: "הרצליה",
    "rishon lezion": "ראשון לציון",
  };
  const key = nameEn.toLowerCase();
  return map[key] ?? nameEn;
}

export async function auditIsraelLocationsFromApi(): Promise<DataForSeoAuditResult["locations"]> {
  const auth = dataForSeoBasicAuth();
  const res = await fetch("https://api.dataforseo.com/v3/serp/google/locations/il", {
    headers: { Authorization: `Basic ${auth}` },
  });
  if (!res.ok) throw new Error(`locations_il_http_${res.status}`);
  const json = await res.json();
  const rows = (json.tasks?.[0]?.result ?? []) as ApiLocation[];
  const cities = rows.filter((r) => r.location_type === "City" && r.country_iso_code === "IL");
  const country = rows.find((r) => r.location_type === "Country" && r.country_iso_code === "IL");
  const byCode = new Map(cities.map((c) => [c.location_code, c]));

  const curatedIssues: DataForSeoAuditResult["locations"]["curatedIssues"] = [];
  for (const city of DATAFORSEO_IL_CITIES) {
    const api = byCode.get(city.code);
    if (!api) {
      curatedIssues.push({ code: city.code, issue: "missing_from_api" });
      continue;
    }
    if (api.country_iso_code !== "IL") {
      curatedIssues.push({ code: city.code, issue: "wrong_country", detail: api.country_iso_code });
    }
    if (!api.location_name.endsWith("Israel") && !api.location_name.includes("Israel")) {
      curatedIssues.push({ code: city.code, issue: "name_missing_israel", detail: api.location_name });
    }
    const primary = api.location_name.split(",")[0]?.trim() ?? "";
    const enOk =
      primary.toLowerCase().includes(city.nameEn.split("-")[0]!.trim().toLowerCase()) ||
      city.aliases.some((a) => primary.toLowerCase().includes(a.toLowerCase()));
    if (!enOk) {
      curatedIssues.push({
        code: city.code,
        issue: "name_mismatch",
        detail: `${city.nameEn} vs API «${api.location_name}»`,
      });
    }
  }

  if (country?.location_code !== DATAFORSEO_IL_COUNTRY_CODE) {
    curatedIssues.push({
      code: DATAFORSEO_IL_COUNTRY_CODE,
      issue: "country_code_mismatch",
      detail: String(country?.location_code),
    });
  }

  const discoverExtra: DataForSeoIlCity[] = [];
  const curatedCodes = new Set(DATAFORSEO_IL_CITIES.map((c) => c.code));
  for (const needle of WAVE1_EXTRA_NAMES) {
    const hits = cities.filter((c) =>
      c.location_name.toLowerCase().includes(needle.toLowerCase()),
    );
    for (const pick of hits) {
      if (curatedCodes.has(pick.location_code)) continue;
      if (discoverExtra.some((d) => d.code === pick.location_code)) continue;
      const nameEn = pick.location_name.split(",")[0]?.trim() ?? pick.location_name;
      discoverExtra.push({
        code: pick.location_code,
        nameHe: needle === "כרמיאל" ? "כרמיאל" : heNameForDiscovered(nameEn),
        nameEn,
        aliases: [nameEn.toLowerCase(), needle.toLowerCase(), ...(needle === "כרמיאל" ? ["כרמיאל"] : [])],
      });
      curatedCodes.add(pick.location_code);
    }
  }

  return {
    apiCostUsd: json.cost ?? 0,
    country: country ? { code: country.location_code, name: country.location_name } : null,
    cityCount: cities.length,
    curatedIssueCount: curatedIssues.length,
    curatedIssues,
    suggestedNewCities: discoverExtra,
    snapshot: {
      source: "https://api.dataforseo.com/v3/serp/google/locations/il",
      syncedAt: new Date().toISOString(),
      countryCode: country?.location_code ?? null,
      cities: cities.map((r) => ({
        code: r.location_code,
        nameEn: r.location_name.split(",")[0]?.trim() ?? r.location_name,
        fullName: r.location_name,
      })),
    },
  };
}

export const SOV_SPA_SCENARIOS = [
  {
    id: "mobile_ramat_gan_poisoned",
    locationLabel: "Ramat Gan",
    location_code: SOV_SPA_AUDIT.ramatGanCode,
    device: "mobile" as const,
    resolvePoisonedResults: true,
    seDomain: null as string | null,
  },
  {
    id: "mobile_ramat_gan_no_poisoned",
    locationLabel: "Ramat Gan",
    location_code: SOV_SPA_AUDIT.ramatGanCode,
    device: "mobile" as const,
    resolvePoisonedResults: false,
    seDomain: null,
  },
  {
    id: "desktop_ramat_gan",
    locationLabel: "Ramat Gan",
    location_code: SOV_SPA_AUDIT.ramatGanCode,
    device: "desktop" as const,
    resolvePoisonedResults: true,
    seDomain: null,
  },
  {
    id: "mobile_israel",
    locationLabel: "Israel",
    location_code: SOV_SPA_AUDIT.israelCode,
    device: "mobile" as const,
    resolvePoisonedResults: true,
    seDomain: null,
  },
  {
    id: "mobile_ramat_gan_google_co_il",
    locationLabel: "Ramat Gan",
    location_code: SOV_SPA_AUDIT.ramatGanCode,
    device: "mobile" as const,
    resolvePoisonedResults: true,
    seDomain: "google.co.il",
  },
];

function buildDefaultRecommendations(rows: DataForSeoAuditComparisonRow[]): string[] {
  const poisonedOn = rows.filter((r) => r.resolve_poisoned_results);
  const poisonedOff = rows.find((r) => r.scenario === "mobile_ramat_gan_no_poisoned");
  const googleCoIl = rows.find((r) => r.scenario === "mobile_ramat_gan_google_co_il");
  const autoMobile = rows.find((r) => r.scenario === "mobile_ramat_gan_poisoned");

  const recs: string[] = [
    "Use city `location_code` from synced GET /locations/il; country 2376 only when the user explicitly chooses countrywide.",
    "Keep `resolve_goto_urls: true` for all live visibility checks (production parser depends on it).",
    "Default `resolve_poisoned_results` to off; enable only for investigations (compare poisoned on/off in this audit).",
    "Request `depth: 20` but report actual organic rows returned; depth 0 is an empty sample, not a ranking failure.",
    "Keep `load_async_ai_overview: true` and parse AI references even when `asynchronous_ai_overview` is true.",
  ];

  if (googleCoIl && autoMobile) {
    const sameRank = googleCoIl.organic_rank === autoMobile.organic_rank;
    const sameDepth = googleCoIl.organic_depth_checked === autoMobile.organic_depth_checked;
    recs.push(
      sameRank && sameDepth
        ? "`se_domain: google.co.il` matched auto domain results for Ramat Gan mobile in this run — still set explicitly for Hebrew IL checks if product owners prefer."
        : "`se_domain: google.co.il` differed from auto on rank/depth — prefer explicit `google.co.il` for Hebrew Israel SERPs after owner review.",
    );
  }

  const avgFromWebPoisoned = poisonedOn.map((r) => r.organic_results_from_web);
  if (avgFromWebPoisoned.some((s) => s.startsWith("20/20") || s === "20/20")) {
    recs.push("When poisoned correction is on, expect high `from_web` counts; do not treat as customer-facing signal.");
  }
  if (poisonedOff) {
    recs.push(
      `Poisoned off (${poisonedOff.scenario}): rank=${poisonedOff.organic_rank ?? "—"}, depth=${poisonedOff.organic_depth_checked} — use as baseline for organic lists when correction is disabled.`,
    );
  }
  return recs;
}

export async function runSovSpaScenario(
  scenarioId: string,
): Promise<{ row: DataForSeoAuditComparisonRow; costUsd: number }> {
  const scenario = SOV_SPA_SCENARIOS.find((s) => s.id === scenarioId);
  if (!scenario) throw new Error("unknown_scenario");

  const { row, costUsd, checkUrl, seDomainReturned, taskId } = await fetchDataForSeoOrganicLiveTask({
    query: SOV_SPA_AUDIT.keyword,
    locationCode: scenario.location_code,
    language: "he",
    device: scenario.device,
    domain: SOV_SPA_AUDIT.domain,
    homeUrl: SOV_SPA_AUDIT.homeUrl,
    options: {
      resolvePoisonedResults: scenario.resolvePoisonedResults,
      seDomain: scenario.seDomain,
      loadAsyncAiOverview: true,
    },
  });

  const fw = fromWebSummary(row.providerTrace);
  const state = organicRowState(row);
  const score = scoreGoogleOrganic([row], "en");
  const recs = buildVisibilityRecommendations({
    locale: "en",
    homeUrl: SOV_SPA_AUDIT.homeUrl,
    services: [],
    area: scenario.locationLabel,
    googleRows: [row],
    discoveryRows: [],
    rich: [],
  });
  const seoPushRec = recs.some((r) =>
    /promote|קידום|page-specific|עמוד|specific page/i.test(`${r.title} ${r.action}`),
  );

  return {
    costUsd: costUsd ?? 0,
    row: {
      scenario: scenario.id,
      location: scenario.locationLabel,
      location_code: scenario.location_code,
      device: scenario.device,
      language: "he",
      keyword: SOV_SPA_AUDIT.keyword,
      resolve_poisoned_results: scenario.resolvePoisonedResults,
      se_domain_requested: scenario.seDomain,
      se_domain_returned: seDomainReturned,
      organic_rank: row.organicPosition,
      organic_url: row.organicUrl,
      organic_depth_checked: row.organicDepthChecked,
      organic_row_state: state,
      ai_status: row.aiStatus,
      ai_citation_url: row.aiCitationUrl ?? null,
      google_score_label: score.label,
      seo_push_recommendation: seoPushRec,
      organic_results_from_web: `${fw.fromWeb}/${fw.total}`,
      gl_check_url: glFromCheckUrl(checkUrl),
      cost_usd: costUsd,
      task_id: taskId,
      partial_error: row.partialError ?? null,
      check_url: checkUrl,
    },
  };
}

/** Merge step outputs into final audit payload (client/orchestrator). */
export function assembleDataForSeoAuditResult(input: {
  ranAt: string;
  locations: DataForSeoAuditResult["locations"];
  comparisonRows: DataForSeoAuditComparisonRow[];
}): DataForSeoAuditResult {
  const spentUsd = input.comparisonRows.reduce((sum, r) => sum + (r.cost_usd ?? 0), 0);
  return {
    ok: true,
    ranAt: input.ranAt,
    spentUsd,
    budgetUsdMax: DATAFORSEO_AUDIT_BUDGET_USD,
    locations: input.locations,
    comparisonRows: input.comparisonRows,
    recommendations: {
      defaultForAllBusinesses: buildDefaultRecommendations(input.comparisonRows),
    },
  };
}