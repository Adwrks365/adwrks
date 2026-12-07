/** One-off Scrapingdog parameter diagnostics — redacts API key in output. */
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

loadEnvFile(join(webRoot, ".env.vercel.development"));
loadEnvFile(join(webRoot, ".env.local"));

const apiKey = process.env.SCRAPINGDOG_API_KEY?.trim();
const OUT = join(webRoot, "..", "migration-audit/site-check/scrapingdog-diag/scrapingdog-http-diag-latest.json");

async function probe(label: string, params: Record<string, string>) {
  const p = new URLSearchParams({ ...params, api_key: apiKey ?? "" });
  const res = await fetch(`https://api.scrapingdog.com/google/?${p}`, { signal: AbortSignal.timeout(60_000) });
  let body = await res.text();
  if (apiKey) body = body.split(apiKey).join("[REDACTED]");
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    json = { raw: body.slice(0, 500) };
  }
  return { label, http: res.status, json };
}

async function main() {
  if (!apiKey) {
    writeFileSync(OUT, JSON.stringify({ testKind: "not_run", reason: "SCRAPINGDOG_API_KEY missing" }, null, 2));
    process.exit(2);
  }
  const probes = [
    await probe("minimal_il", { query: "test", country: "il" }),
    await probe("advance_mobile_iw", {
      query: "הובלות בירושלים",
      country: "il",
      domain: "google.co.il",
      language: "iw",
      location: "Jerusalem,Israel",
      advance_search: "true",
      mob_search: "true",
    }),
    await probe("advance_mobile_he", {
      query: "הובלות בירושלים",
      country: "il",
      domain: "google.co.il",
      language: "he",
      location: "Jerusalem,Israel",
      advance_search: "true",
      mob_search: "true",
    }),
  ];

  const out = {
    generatedAt: new Date().toISOString(),
    testKind: "live_provider_api_diag",
    meta: { keyPresent: true, keyLength: apiKey.length },
    probes,
  };
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log("Wrote", OUT);
}

main();