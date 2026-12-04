/**
 * Controlled paid SERP experiment — sov-spa.co.il / «עיסוי ראש עם מים»
 *
 * Dry-run (default): prints scenarios + cost estimate only.
 * Execute: DATAFORSEO_EXECUTE=1 node scripts/diagnose-sov-spa-dataforseo.mjs
 *
 * Requires DATAFORSEO_LOGIN, DATAFORSEO_PASSWORD in env.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT_DIR = join(ROOT, "migration-audit/site-check/dataforseo-diag/sov-spa");

const KEYWORD = "עיסוי ראש עם מים";
const DOMAIN = "sov-spa.co.il";
const HOME = "https://sov-spa.co.il/";
const RAMAT_GAN = 1007897;
const ISRAEL = 2376;
const DEPTH = 20;

const SCENARIOS = [
  {
    id: "mobile_ramat_gan_poisoned",
    label: "Mobile · Ramat Gan · poisoned on",
    location_code: RAMAT_GAN,
    device: "mobile",
    resolve_poisoned_results: true,
    se_domain: null,
  },
  {
    id: "mobile_ramat_gan_no_poisoned",
    label: "Mobile · Ramat Gan · poisoned off",
    location_code: RAMAT_GAN,
    device: "mobile",
    resolve_poisoned_results: false,
    se_domain: null,
  },
  {
    id: "desktop_ramat_gan",
    label: "Desktop · Ramat Gan · poisoned on",
    location_code: RAMAT_GAN,
    device: "desktop",
    resolve_poisoned_results: true,
    se_domain: null,
  },
  {
    id: "mobile_israel",
    label: "Mobile · Israel country · poisoned on",
    location_code: ISRAEL,
    device: "mobile",
    resolve_poisoned_results: true,
    se_domain: null,
  },
  {
    id: "mobile_ramat_gan_google_co_il",
    label: "Mobile · Ramat Gan · se_domain=google.co.il",
    location_code: RAMAT_GAN,
    device: "mobile",
    resolve_poisoned_results: true,
    se_domain: "google.co.il",
  },
];

const BASE_PER_TASK = 0.002;
const POISONED_EXTRA = 0.002;
const ASYNC_AI_EXTRA = 0.002;
const GOTO_FLAGS = true;

function estimateUsd(s) {
  let usd = BASE_PER_TASK + ASYNC_AI_EXTRA;
  if (s.resolve_poisoned_results) usd += POISONED_EXTRA;
  return usd;
}

const totalEstimate = SCENARIOS.reduce((sum, s) => sum + estimateUsd(s), 0);

console.log("DataForSEO SOV SPA diagnostic");
console.log(`Keyword: ${KEYWORD}`);
console.log(`Domain: ${DOMAIN}`);
console.log(`Scenarios: ${SCENARIOS.length}`);
console.log(`Estimated total (if all run): ~$${totalEstimate.toFixed(3)} USD`);
console.log("");
for (const s of SCENARIOS) {
  console.log(`- ${s.id}: ${s.label} (~$${estimateUsd(s).toFixed(3)})`);
}
console.log("");
console.log("Set DATAFORSEO_EXECUTE=1 to run paid live/advanced tasks.");

if (process.env.DATAFORSEO_EXECUTE !== "1") {
  process.exit(0);
}

const login = process.env.DATAFORSEO_LOGIN?.trim();
const password = process.env.DATAFORSEO_PASSWORD?.trim();
if (!login || !password) {
  console.error("Missing DATAFORSEO_LOGIN or DATAFORSEO_PASSWORD");
  process.exit(1);
}

const auth = Buffer.from(`${login}:${password}`).toString("base64");
const API = "https://api.dataforseo.com/v3/serp/google/organic/live/advanced";

mkdirSync(OUT_DIR, { recursive: true });

for (const scenario of SCENARIOS) {
  const body = {
    keyword: KEYWORD,
    location_code: scenario.location_code,
    language_code: "he",
    device: scenario.device,
    os: scenario.device === "mobile" ? "android" : "windows",
    depth: DEPTH,
    load_async_ai_overview: true,
    ...(GOTO_FLAGS ? { resolve_goto_urls: true } : {}),
    ...(scenario.resolve_poisoned_results ? { resolve_poisoned_results: true } : {}),
    ...(scenario.se_domain ? { se_domain: scenario.se_domain } : {}),
  };

  const started = Date.now();
  const res = await fetch(API, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([body]),
  });
  const json = await res.json();
  const task = json.tasks?.[0];
  const result = task?.result?.[0];
  const items = result?.items ?? [];
  const organic = items.filter((i) => i.type === "organic");
  const hosts = organic.slice(0, DEPTH).map((row) => {
    const url = row.url ?? "";
    let host = row.domain ?? "";
    try {
      if (url) host = new URL(url).hostname;
    } catch {
      /* keep domain */
    }
    return {
      rank_group: row.rank_group,
      host,
      from_web: Array.isArray(row.checks) && row.checks.includes("from_web"),
    };
  });
  const domainHit = hosts.find((h) => h.host?.includes(DOMAIN.replace(/^www\./, "")));

  const artifact = {
    scenario: scenario.id,
    label: scenario.label,
    request: body,
    elapsedMs: Date.now() - started,
    costUsd: json.cost ?? task?.cost ?? null,
    taskId: task?.id ?? null,
    taskStatus: task?.status_code,
    check_url: result?.check_url ?? null,
    se_domain: result?.se_domain ?? null,
    organicReturned: organic.length,
    domainFound: Boolean(domainHit),
    domainPosition: domainHit?.rank_group ?? null,
    glParam: (() => {
      try {
        return result?.check_url ? new URL(result.check_url).searchParams.get("gl") : null;
      } catch {
        return null;
      }
    })(),
    topOrganic: hosts,
    rawItems: items,
  };

  const path = join(OUT_DIR, `${scenario.id}.json`);
  writeFileSync(path, JSON.stringify(artifact, null, 2));
  console.log(`wrote ${path} cost=${artifact.costUsd} organic=${artifact.organicReturned} domain=${artifact.domainFound}`);
}