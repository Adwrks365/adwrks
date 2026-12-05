/**
 * 1) Free GET /v3/serp/google/locations/il validation (code + name + country)
 * 2) Five SOV SPA live scenarios — max $0.10 total, no retries
 *
 * Usage (from web/):
 *   npx tsx scripts/run-dataforseo-audit-live.mts
 *
 * Credentials: DATAFORSEO_LOGIN + DATAFORSEO_PASSWORD in env, .env.local, or DATAFORSEO_ENV_FILE
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
import { loadDataForSeoEnv, dataForSeoCredentialsReady } from "./load-dataforseo-env.mjs";
import {
  DATAFORSEO_IL_CITIES,
  DATAFORSEO_IL_COUNTRY_CODE,
  type DataForSeoIlCity,
} from "../src/lib/search-visibility/data/dataforseo-locations-il";
import { fetchDataForSeoOrganicLiveTask } from "../src/lib/search-visibility/dataforseo-live-task";
import { buildVisibilityRecommendations } from "../src/lib/business-visibility/report-summary";
import { scoreGoogleOrganic } from "../src/lib/business-visibility/visibility-summary-scores";
import { organicRowState } from "../src/lib/search-visibility/organic-row-label";
loadDataForSeoEnv();

const ROOT = join(SCRIPT_DIR, "..", "..");
const OUT_DIR = join(ROOT, "migration-audit/site-check/dataforseo-diag");
const MAX_BUDGET_USD = 0.1;

const KEYWORD = "עיסוי ראש עם מים";
const DOMAIN = "sov-spa.co.il";
const HOME = "https://sov-spa.co.il/";
const RAMAT_GAN = 1008004;
const ISRAEL = 2376;

const WAVE1_EXTRA_NAMES = ["Karmiel", "Carmiel", "כרמיאל"];

type ApiLocation = {
  location_code: number;
  location_name: string;
  country_iso_code: string;
  location_type: string;
};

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
  const total = top.length;
  const fromWeb = top.filter((r) => r.fromWeb).length;
  return { total, fromWeb };
}

async function auditLocations(auth: string) {
  const res = await fetch("https://api.dataforseo.com/v3/serp/google/locations/il", {
    headers: { Authorization: `Basic ${auth}` },
  });
  if (res.status === 401) {
    throw new Error(
      "locations_il_http_401 — check DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD in web/.env.dataforseo (API Access in DataForSEO dashboard; password is not the same field as login)",
    );
  }
  if (!res.ok) throw new Error(`locations_il_http_${res.status}`);
  const json = await res.json();
  const rows = (json.tasks?.[0]?.result ?? []) as ApiLocation[];
  const cities = rows.filter((r) => r.location_type === "City" && r.country_iso_code === "IL");
  const country = rows.find((r) => r.location_type === "Country" && r.country_iso_code === "IL");
  const byCode = new Map(cities.map((c) => [c.location_code, c]));

  const curatedIssues: Array<{ code: number; issue: string; detail?: string }> = [];
  for (const city of DATAFORSEO_IL_CITIES) {
    const api = byCode.get(city.code);
    if (!api) {
      curatedIssues.push({ code: city.code, issue: "missing_from_api" });
      continue;
    }
    if (api.country_iso_code !== "IL") {
      curatedIssues.push({ code: city.code, issue: "wrong_country", detail: api.country_iso_code });
    }
    if (!api.location_name.includes("Israel")) {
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
  for (const needle of WAVE1_EXTRA_NAMES) {
    const hits = cities.filter((c) =>
      c.location_name.toLowerCase().includes(needle.toLowerCase()),
    );
    if (hits.length === 0) continue;
    const pick = hits[0]!;
    if (DATAFORSEO_IL_CITIES.some((c) => c.code === pick.location_code)) continue;
    const nameEn = pick.location_name.split(",")[0]?.trim() ?? pick.location_name;
    discoverExtra.push({
      code: pick.location_code,
      nameHe: "כרמיאל",
      nameEn: nameEn.includes("Karmiel") || nameEn.includes("Carmiel") ? nameEn : "Karmiel",
      aliases: [nameEn.toLowerCase(), "karmiel", "carmiel", "כרמיאל"],
    });
  }

  const snapshotPath = join(
    ROOT,
    "web/src/lib/search-visibility/data/dataforseo-locations-il.json",
  );
  writeFileSync(
    snapshotPath,
    JSON.stringify(
      {
        source: "https://api.dataforseo.com/v3/serp/google/locations/il",
        syncedAt: new Date().toISOString(),
        countryCode: country?.location_code ?? null,
        cities: cities.map((r) => ({
          code: r.location_code,
          nameEn: r.location_name.split(",")[0]?.trim(),
          fullName: r.location_name,
        })),
      },
      null,
      2,
    ),
  );

  const reportPath = join(ROOT, "migration-audit/site-check/DATAFORSEO_LOCATIONS_IL_AUDIT.json");
  const report = {
    syncedAt: new Date().toISOString(),
    apiCostUsd: json.cost ?? 0,
    country: country ? { code: country.location_code, name: country.location_name } : null,
    cityCount: cities.length,
    curatedIssueCount: curatedIssues.length,
    curatedIssues,
    suggestedNewCities: discoverExtra,
  };
  writeFileSync(reportPath, JSON.stringify(report, null, 2));

  if (discoverExtra.length > 0 && process.env.DATAFORSEO_MERGE_CITIES === "1") {
    mergeCitiesIntoCuratedTs(discoverExtra);
  }

  return { curatedIssues, discoverExtra, reportPath, snapshotPath };
}

function mergeCitiesIntoCuratedTs(extra: DataForSeoIlCity[]) {
  const tsPath = join(ROOT, "web/src/lib/search-visibility/data/dataforseo-locations-il.ts");
  let src = readFileSync(tsPath, "utf8");
  for (const city of extra) {
    if (src.includes(`code: ${city.code}`)) continue;
    const entry = `  { code: ${city.code}, nameHe: "${city.nameHe}", nameEn: "${city.nameEn}", aliases: ${JSON.stringify(city.aliases)} },\n`;
    src = src.replace(
      /export const DATAFORSEO_IL_CITIES: readonly DataForSeoIlCity\[] = \[\n/,
      `export const DATAFORSEO_IL_CITIES: readonly DataForSeoIlCity[] = [\n${entry}`,
    );
  }
  writeFileSync(tsPath, src);
}

const SCENARIOS = [
  {
    id: "mobile_ramat_gan_poisoned",
    locationLabel: "Ramat Gan",
    location_code: RAMAT_GAN,
    device: "mobile" as const,
    resolvePoisonedResults: true,
    seDomain: null as string | null,
  },
  {
    id: "mobile_ramat_gan_no_poisoned",
    locationLabel: "Ramat Gan",
    location_code: RAMAT_GAN,
    device: "mobile" as const,
    resolvePoisonedResults: false,
    seDomain: null,
  },
  {
    id: "desktop_ramat_gan",
    locationLabel: "Ramat Gan",
    location_code: RAMAT_GAN,
    device: "desktop" as const,
    resolvePoisonedResults: true,
    seDomain: null,
  },
  {
    id: "mobile_israel",
    locationLabel: "Israel",
    location_code: ISRAEL,
    device: "mobile" as const,
    resolvePoisonedResults: true,
    seDomain: null,
  },
  {
    id: "mobile_ramat_gan_google_co_il",
    locationLabel: "Ramat Gan",
    location_code: RAMAT_GAN,
    device: "mobile" as const,
    resolvePoisonedResults: true,
    seDomain: "google.co.il",
  },
];

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });

  if (!dataForSeoCredentialsReady()) {
    const msg = {
      status: "blocked",
      reason: "DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD are not available locally",
      hint: "Set in web/.env.dataforseo or env vars (Vercel pull uses [SENSITIVE] placeholders only)",
      budgetUsdMax: MAX_BUDGET_USD,
    };
    const out = join(OUT_DIR, "RUN_STATUS.json");
    writeFileSync(out, JSON.stringify(msg, null, 2));
    console.error(JSON.stringify(msg, null, 2));
    process.exit(2);
  }

  const login = process.env.DATAFORSEO_LOGIN!.trim();
  const password = process.env.DATAFORSEO_PASSWORD!.trim();
  const auth = Buffer.from(`${login}:${password}`).toString("base64");

  console.log("Step 1: locations/il (free)");
  const loc = await auditLocations(auth);
  console.log(
    `  curated issues: ${loc.curatedIssues.length}, suggested new: ${loc.discoverExtra.map((c) => `${c.nameEn}=${c.code}`).join(", ") || "none"}`,
  );

  let spent = 0;
  const table: Record<string, unknown>[] = [];

  console.log("Step 2: SOV SPA live scenarios (max $", MAX_BUDGET_USD, ")");
  for (const scenario of SCENARIOS) {
    if (spent >= MAX_BUDGET_USD) {
      console.error("Budget cap reached — skipping remaining scenarios");
      break;
    }

    const { row, costUsd, checkUrl, seDomainReturned, taskId } =
      await fetchDataForSeoOrganicLiveTask({
        query: KEYWORD,
        locationCode: scenario.location_code,
        language: "he",
        device: scenario.device,
        domain: DOMAIN,
        homeUrl: HOME,
        options: {
          resolvePoisonedResults: scenario.resolvePoisonedResults,
          seDomain: scenario.seDomain,
          loadAsyncAiOverview: true,
        },
      });

    const cost = costUsd ?? 0;
    spent += cost;

    const fw = fromWebSummary(row.providerTrace);
    const gl = glFromCheckUrl(checkUrl);
    const state = organicRowState(row);
    const score = scoreGoogleOrganic([row], "en");
    const recs = buildVisibilityRecommendations({
      locale: "en",
      homeUrl: HOME,
      services: [],
      area: scenario.locationLabel,
      googleRows: [row],
      discoveryRows: [],
      rich: [],
    });
    const seoPushRec = recs.some((r) => /promote|קידום|page-specific|עמוד/i.test(`${r.title} ${r.action}`));

    const rowOut = {
      scenario: scenario.id,
      location: scenario.locationLabel,
      location_code: scenario.location_code,
      device: scenario.device,
      language: "he",
      keyword: KEYWORD,
      resolve_poisoned_results: scenario.resolvePoisonedResults,
      se_domain_requested: scenario.seDomain,
      se_domain_returned: seDomainReturned,
      organic_rank: row.organicPosition,
      organic_url: row.organicUrl,
      organic_depth_checked: row.organicDepthChecked,
      organic_row_state: state,
      google_score_label: score.label,
      seo_push_recommendation: seoPushRec,
      organic_results_from_web: `${fw.fromWeb}/${fw.total}`,
      gl_check_url: gl,
      cost_usd: costUsd,
      task_id: taskId,
      partial_error: row.partialError ?? null,
    };

    table.push(rowOut);
    const serpDir = join(OUT_DIR, "sov-spa");
    mkdirSync(serpDir, { recursive: true });
    writeFileSync(
      join(serpDir, `${scenario.id}.json`),
      JSON.stringify(
        {
          ...rowOut,
          check_url: checkUrl,
          row,
        },
        null,
        2,
      ),
    );
    console.log(
      `  ${scenario.id}: cost=$${costUsd ?? "?"} rank=${row.organicPosition ?? "—"} depth=${row.organicDepthChecked} gl=${gl} state=${state}`,
    );
  }

  const summary = {
    ranAt: new Date().toISOString(),
    spentUsd: spent,
    budgetUsdMax: MAX_BUDGET_USD,
    locationsAudit: loc.reportPath,
    comparisonRows: table,
  };
  writeFileSync(join(OUT_DIR, "SOV_SPA_COMPARISON.json"), JSON.stringify(summary, null, 2));
  writeFileSync(
    join(ROOT, "migration-audit/site-check/DATAFORSEO_SOV_SPA_LIVE_EXPERIMENT.md"),
    buildMarkdown(table, spent, loc),
  );
}

function buildMarkdown(
  table: Record<string, unknown>[],
  spent: number,
  loc: Awaited<ReturnType<typeof auditLocations>>,
) {
  const lines = [
    "# SOV SPA — live DataForSEO experiment",
    "",
    `Ran: ${new Date().toISOString()} · Spent: **$${spent.toFixed(4)}** · Cap: $${MAX_BUDGET_USD}`,
    "",
    "## Locations audit (free)",
    "",
    `- Curated issues: **${loc.curatedIssues.length}**`,
  ];
  if (loc.discoverExtra.length) {
    lines.push(`- Suggested new cities: ${loc.discoverExtra.map((c) => `${c.nameEn} (\`${c.code}\`)`).join(", ")}`);
  }
  lines.push("", "## Comparison table", "", "| Scenario | Location | Device | Poisoned | se_domain | Rank | URL | Depth | gl | from_web | Cost USD | Row state |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of table) {
    lines.push(
      `| ${r.scenario} | ${r.location} | ${r.device} | ${r.resolve_poisoned_results} | ${r.se_domain_requested ?? "auto"} → ${r.se_domain_returned ?? "—"} | ${r.organic_rank ?? "—"} | ${(r.organic_url as string)?.slice(0, 40) ?? "—"} | ${r.organic_depth_checked} | ${r.gl_check_url ?? "—"} | ${r.organic_results_from_web} | ${r.cost_usd ?? "—"} | ${r.organic_row_state} |`,
    );
  }
  lines.push("", "## Recommended default for all businesses", "", "(See DATAFORSEO_API_ACCURACY_AUDIT.md § after live rows.)");
  return lines.join("\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});