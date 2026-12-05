/**
 * Write API/CLI audit JSON to migration-audit files and merge suggested cities.
 * Usage: node scripts/persist-dataforseo-audit-result.mjs path/to/result.json
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const inputPath = process.argv[2];
if (!inputPath) {
  console.error("Usage: node scripts/persist-dataforseo-audit-result.mjs <result.json>");
  process.exit(1);
}

const data = JSON.parse(readFileSync(inputPath, "utf8"));
const OUT_DIR = join(ROOT, "migration-audit/site-check/dataforseo-diag");
mkdirSync(OUT_DIR, { recursive: true });

writeFileSync(
  join(ROOT, "web/src/lib/search-visibility/data/dataforseo-locations-il.json"),
  JSON.stringify(data.locations.snapshot, null, 2),
);
writeFileSync(
  join(ROOT, "migration-audit/site-check/DATAFORSEO_LOCATIONS_IL_AUDIT.json"),
  JSON.stringify(
    {
      syncedAt: data.ranAt,
      apiCostUsd: data.locations.apiCostUsd,
      country: data.locations.country,
      cityCount: data.locations.cityCount,
      curatedIssueCount: data.locations.curatedIssueCount,
      curatedIssues: data.locations.curatedIssues,
      suggestedNewCities: data.locations.suggestedNewCities,
    },
    null,
    2,
  ),
);

const serpDir = join(OUT_DIR, "sov-spa");
mkdirSync(serpDir, { recursive: true });
for (const row of data.comparisonRows) {
  writeFileSync(join(serpDir, `${row.scenario}.json`), JSON.stringify(row, null, 2));
}
writeFileSync(
  join(OUT_DIR, "SOV_SPA_COMPARISON.json"),
  JSON.stringify(
    {
      ranAt: data.ranAt,
      spentUsd: data.spentUsd,
      budgetUsdMax: data.budgetUsdMax,
      comparisonRows: data.comparisonRows,
    },
    null,
    2,
  ),
);

const tsPath = join(ROOT, "web/src/lib/search-visibility/data/dataforseo-locations-il.ts");
let ts = readFileSync(tsPath, "utf8");
for (const city of data.locations.suggestedNewCities ?? []) {
  if (ts.includes(`code: ${city.code}`)) continue;
  const nameEn = city.nameEn.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const entry = `  { code: ${city.code}, nameHe: "${city.nameHe}", nameEn: "${nameEn}", aliases: ${JSON.stringify(city.aliases)} },\n`;
  ts = ts.replace(
    /export const DATAFORSEO_IL_CITIES: readonly DataForSeoIlCity\[] = \[\n/,
    `export const DATAFORSEO_IL_CITIES: readonly DataForSeoIlCity[] = [\n${entry}`,
  );
}
writeFileSync(tsPath, ts);

const md = buildMarkdown(data);
writeFileSync(join(ROOT, "migration-audit/site-check/DATAFORSEO_SOV_SPA_LIVE_EXPERIMENT.md"), md);
console.log("persisted audit artifacts");

function buildMarkdown(data) {
  const lines = [
    "# SOV SPA — live DataForSEO experiment",
    "",
    `Ran: ${data.ranAt} · Spent: **$${data.spentUsd.toFixed(4)}** · Cap: $${data.budgetUsdMax}`,
    "",
    "## Locations audit (free)",
    "",
    `- API cost: $${data.locations.apiCostUsd}`,
    `- Curated issues: **${data.locations.curatedIssueCount}**`,
  ];
  if (data.locations.suggestedNewCities?.length) {
    lines.push(
      `- Cities added to curated list: ${data.locations.suggestedNewCities.map((c) => `${c.nameEn} (\`${c.code}\`)`).join(", ")}`,
    );
  }
  lines.push(
    "",
    "## Comparison table",
    "",
    "| Scenario | Location | Device | Poisoned | se_domain | Rank | URL | Depth | gl | from_web | Cost USD | Row state | AI overview |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  );
  for (const r of data.comparisonRows) {
    lines.push(
      `| ${r.scenario} | ${r.location} | ${r.device} | ${r.resolve_poisoned_results} | ${r.se_domain_requested ?? "auto"} → ${r.se_domain_returned ?? "—"} | ${r.organic_rank ?? "—"} | ${(r.organic_url ?? "—").toString().slice(0, 36)} | ${r.organic_depth_checked} | ${r.gl_check_url ?? "—"} | ${r.organic_results_from_web} | ${r.cost_usd ?? "—"} | ${r.organic_row_state} | ${r.ai_status} |`,
    );
  }
  lines.push("", "## Recommended defaults (all businesses)", "");
  for (const r of data.recommendations.defaultForAllBusinesses) {
    lines.push(`- ${r}`);
  }
  return lines.join("\n");
}