/**
 * Side-by-side live probe: DataForSEO organic advanced vs Scrapingdog Google Search (advance_search).
 * Loads credentials from web/.env.dataforseo and SCRAPINGDOG_API_KEY from web/.env.local — never commits secrets.
 * Writes redacted JSON to migration-audit/site-check/scrapingdog-diag/comparison-latest.json
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvFile(path: string) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m) continue;
    if (process.env[m[1]]) continue;
    process.env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
}

for (const name of [".env.dataforseo", ".env.local", ".env.vercel.prod"]) {
  loadEnvFile(join(webRoot, name));
}

const login = process.env.DATAFORSEO_LOGIN?.trim();
const password = process.env.DATAFORSEO_PASSWORD?.trim();
const scrapingdogKey = process.env.SCRAPINGDOG_API_KEY?.trim();

/** Approved probe budget — organic matrix only (no full visibility check). */
const MAX_DATAFORSEO_USD = Number.parseFloat(process.env.VISIBILITY_PROBE_MAX_USD ?? "0.35");

const CASES = [
  {
    id: "he-local-jerusalem",
    query: "הובלות בירושלים",
    locationCode: 1007998,
    language: "he",
    scrapingdog: { country: "il", domain: "google.co.il", language: "iw", location: "Jerusalem,Israel" },
  },
  {
    id: "he-organic-visibility",
    query: "עיסוי ראש יפני רמת גן",
    locationCode: 1008004,
    language: "he",
    scrapingdog: { country: "il", domain: "google.co.il", language: "iw", location: "Ramat Gan,Israel" },
  },
  {
    id: "en-national",
    query: "digital marketing agency israel",
    locationCode: 2376,
    language: "en",
    scrapingdog: { country: "il", domain: "google.co.il", language: "en", location: "Israel" },
  },
] as const;

const OUT_DIR = join(webRoot, "..", "migration-audit/site-check/scrapingdog-diag");
const OUT = join(OUT_DIR, "comparison-latest.json");

async function dataForSeoOrganic(query: string, locationCode: number, language: string) {
  const auth = Buffer.from(`${login}:${password}`).toString("base64");
  const t0 = Date.now();
  const res = await fetch("https://api.dataforseo.com/v3/serp/google/organic/live/advanced", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify([
      {
        keyword: query,
        location_code: locationCode,
        language_code: language,
        device: "mobile",
        depth: 20,
        load_async_ai_overview: true,
      },
    ]),
    signal: AbortSignal.timeout(120_000),
  });
  const json = await res.json();
  const task = (json as { tasks?: { id?: string; status_code?: number; cost?: number; result?: { items?: unknown[] }[] }[] })
    .tasks?.[0];
  const items = task?.result?.[0]?.items ?? [];
  const organic = (items as { type?: string; rank_group?: number; domain?: string }[]).filter((i) => i.type === "organic");
  return {
    ms: Date.now() - t0,
    http: res.status,
    taskId: task?.id ?? null,
    taskStatus: task?.status_code ?? null,
    costUsd: task?.cost ?? null,
    organicTop5: organic.slice(0, 5).map((r) => ({ rank: r.rank_group, domain: r.domain })),
    aiTypes: (items as { type?: string }[]).filter((i) => /ai_overview/i.test(i.type ?? "")).map((i) => i.type),
  };
}

async function scrapingdogSearch(
  query: string,
  opts: { country: string; domain: string; language: string; location: string },
) {
  const params = new URLSearchParams({
    api_key: scrapingdogKey!,
    query,
    advance_search: "true",
    mob_search: "true",
    country: opts.country,
    domain: opts.domain,
    language: opts.language,
    location: opts.location,
  });
  const t0 = Date.now();
  const res = await fetch(`https://api.scrapingdog.com/google/?${params}`, { signal: AbortSignal.timeout(120_000) });
  const json = (await res.json()) as {
    organic_results?: { rank?: number; link?: string; displayed_link?: string }[];
    ai_overview?: { url?: string; scrapingdog_link?: string; text_blocks?: unknown[] } | string;
    local_results?: unknown[];
  };
  const ai = json.ai_overview;
  let aiMode: "inline" | "async_link" | "missing" = "missing";
  if (ai && typeof ai === "object" && (ai.text_blocks?.length || ai.url)) {
    aiMode = ai.text_blocks?.length ? "inline" : "async_link";
  }
  return {
    ms: Date.now() - t0,
    http: res.status,
    organicTop5: (json.organic_results ?? []).slice(0, 5).map((r) => ({
      rank: r.rank,
      link: r.link ?? r.displayed_link,
    })),
    aiMode,
    hasLocalPack: Array.isArray(json.local_results) && json.local_results.length > 0,
    creditsNote: "Scrapingdog: 10 credits per advance+mobile request (per docs)",
  };
}

async function main() {
  const missingDfs = !login || !password ? ["DATAFORSEO_LOGIN/PASSWORD (web/.env.dataforseo)"] : [];
  const missingDog = !scrapingdogKey ? ["SCRAPINGDOG_API_KEY (web/.env.local — not in git)"] : [];

  const results: Record<string, unknown> = {
    generatedAt: new Date().toISOString(),
    testKind: "live_provider_api" as const,
    missingCredentials: [...missingDfs, ...missingDog],
    budgetUsdCap: MAX_DATAFORSEO_USD,
    cases: [] as unknown[],
  };

  if (missingDfs.length > 0) {
    mkdirSync(OUT_DIR, { recursive: true });
    writeFileSync(OUT, JSON.stringify(results, null, 2));
    console.error("Missing DataForSEO credentials — wrote artifact:", OUT);
    process.exit(2);
  }

  let dfsSpend = 0;
  for (const c of CASES) {
    if (dfsSpend >= MAX_DATAFORSEO_USD) break;
    const row: Record<string, unknown> = { id: c.id, query: c.query, testKind: "live_provider_api" };
    try {
      row.dataforseo = await dataForSeoOrganic(c.query, c.locationCode, c.language);
      const cost = (row.dataforseo as { costUsd?: number }).costUsd;
      if (typeof cost === "number") dfsSpend += cost;
    } catch (e) {
      row.dataforseo = { error: e instanceof Error ? e.message : "failed", testKind: "live_provider_api" };
    }
    if (scrapingdogKey) {
      try {
        row.scrapingdog = await scrapingdogSearch(c.query, c.scrapingdog);
      } catch (e) {
        row.scrapingdog = { error: e instanceof Error ? e.message : "failed" };
      }
    } else {
      row.scrapingdog = { testKind: "not_run", reason: "missing_scrapingdog_api_key" };
    }
    (results.cases as unknown[]).push(row);
  }
  results.dataforseoSpendUsd = dfsSpend;

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT, JSON.stringify(results, null, 2));
  console.log("Wrote", OUT);
}

main();