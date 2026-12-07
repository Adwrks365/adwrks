/**
 * Probes whether Scrapingdog Google SERP can replace DataForSEO public-profile queries.
 * Uses the same query pattern as search-public-profiles.ts (name+country, domain).
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvFile(path: string) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m || process.env[m[1]]) continue;
    process.env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
}

loadEnvFile(join(webRoot, ".env.local"));
loadEnvFile(join(webRoot, ".env.vercel.development"));

const apiKey = process.env.SCRAPINGDOG_API_KEY?.trim();
const OUT = join(webRoot, "..", "migration-audit/site-check/scrapingdog-diag/public-profile-probe-latest.json");

const PROBES = [
  {
    id: "sov-spa",
    businessName: "S.O.V Beauty Spa",
    domain: "sov-spa.co.il",
    countryLabel: "ישראל",
  },
  {
    id: "express-hovalot",
    businessName: "אקספרס הובלות",
    domain: "express-hovalot.co.il",
    countryLabel: "ישראל",
  },
];

function classifyUrl(url: string): string | null {
  if (/linkedin\.com\/(company|showcase)\//i.test(url)) return "LinkedIn";
  if (/facebook\.com\//i.test(url)) return "Facebook";
  if (/instagram\.com\//i.test(url)) return "Instagram";
  if (/google\.com\/maps|maps\.app\.goo\.gl|g\.page/i.test(url)) return "Google Maps";
  if (/youtube\.com\//i.test(url)) return "YouTube";
  return "Web";
}

async function search(query: string) {
  const params = new URLSearchParams({
    api_key: apiKey!,
    query,
    advance_search: "true",
    country: "il",
    domain: "google.co.il",
    language: "iw",
  });
  const t0 = Date.now();
  const res = await fetch(`https://api.scrapingdog.com/google/?${params}`, {
    signal: AbortSignal.timeout(90_000),
  });
  const json = (await res.json()) as {
    organic_results?: { link?: string; title?: string }[];
    local_results?: unknown[];
  };
  const links = (json.organic_results ?? [])
    .map((r) => r.link)
    .filter((u): u is string => Boolean(u))
    .slice(0, 15);
  const classified = links.map((url) => ({ url, platform: classifyUrl(url) }));
  return { ms: Date.now() - t0, http: res.status, linkCount: links.length, classified };
}

async function main() {
  if (!apiKey) {
    const stub = {
      generatedAt: new Date().toISOString(),
      testKind: "not_run",
      reason: "SCRAPINGDOG_API_KEY missing",
    };
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(OUT, JSON.stringify(stub, null, 2));
    console.error("SCRAPINGDOG_API_KEY not set");
    process.exit(2);
  }

  const out: Record<string, unknown> = {
    generatedAt: new Date().toISOString(),
    testKind: "live_provider_api",
    probes: [],
  };

  for (const p of PROBES) {
    const queries = [`${p.businessName} ${p.countryLabel}`, p.domain];
    const queriesOut = [];
    for (const q of queries) {
      queriesOut.push({ query: q, ...(await search(q)) });
    }
    (out.probes as unknown[]).push({ id: p.id, queries: queriesOut });
  }

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log("Wrote", OUT);
}

main();