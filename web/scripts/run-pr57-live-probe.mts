/**
 * PR #57 targeted live probe — sov-spa.co.il only. No full visibility report.
 * Loads web/.env.dataforseo. Writes redacted artifact (no auth).
 */
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvFile(path: string, onlyIfUnset: boolean) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (!m) continue;
    if (onlyIfUnset && process.env[m[1]]) continue;
    const value = m[2].replace(/^"|"$/g, "");
    if (value === "[SENSITIVE]") continue;
    process.env[m[1]] = value;
  }
}

const credsPreInjected = Boolean(process.env.DATAFORSEO_LOGIN?.trim() && process.env.DATAFORSEO_PASSWORD?.trim());
if (!credsPreInjected) {
  for (const name of [".env.vercel.prod", ".env.local", ".env.dataforseo"]) {
    loadEnvFile(join(webRoot, name), false);
  }
}

const login = process.env.DATAFORSEO_LOGIN?.trim();
const password = process.env.DATAFORSEO_PASSWORD?.trim();
if (!login || !password) {
  console.error("Missing DATAFORSEO_LOGIN/PASSWORD in web/.env.dataforseo");
  process.exit(1);
}

const auth = Buffer.from(`${login}:${password}`).toString("base64");
const DOMAIN = "sov-spa.co.il";
/** Matches `profileFromFixture(sov-spa)` public-profile queries. */
const BUSINESS = "S.O.V Beauty Spa";
const COUNTRY_LABEL = "ישראל";
const LOCATION_IL = 2376;
const OUT = join(webRoot, "..", "migration-audit/site-check/dataforseo-diag/pr57-live-probe.json");

const WINDOW_FROM = "2026-12-05 11:15:00 +00:00";
const WINDOW_TO = "2026-12-05 11:40:00 +00:00";

async function api(method: string, url: string, body?: unknown) {
  const t0 = Date.now();
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: body != null ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(300_000),
  });
  const ms = Date.now() - t0;
  const json = (await res.json()) as Record<string, unknown>;
  return { http: res.status, ms, json };
}

function redactTaskSummary(label: string, row: { http: number; ms: number; json: Record<string, unknown> }) {
  const json = row.json as {
    status_code?: number;
    status_message?: string;
    tasks?: {
      id?: string;
      status_code?: number;
      status_message?: string;
      result?: {
        items?: unknown[];
        rank?: number;
        backlinks?: number;
        referring_domains?: number;
        target?: string;
      }[];
    }[];
  };
  const task = json.tasks?.[0];
  const result = task?.result?.[0];
  const items = result?.items;
  return {
    label,
    http: row.http,
    ms: row.ms,
    apiStatusCode: json.status_code ?? null,
    apiStatusMessage: json.status_message ?? null,
    taskId: task?.id ?? null,
    taskStatusCode: task?.status_code ?? null,
    taskStatusMessage: task?.status_message ?? null,
    itemCount: Array.isArray(items) ? items.length : null,
    rank: result?.rank ?? null,
    backlinks: result?.backlinks ?? null,
    referringDomains: result?.referring_domains ?? null,
    target: result?.target ?? null,
  };
}

function redactErrors(row: { http: number; ms: number; json: Record<string, unknown> }, limit = 50) {
  const json = row.json as {
    status_code?: number;
    status_message?: string;
    tasks?: { result?: { datetime?: string; function?: string; error_code?: number; error_message?: string; id?: string }[] }[];
  };
  const hits = json.tasks?.[0]?.result?.slice(0, limit) ?? [];
  return {
    http: row.http,
    ms: row.ms,
    apiStatusCode: json.status_code ?? null,
    apiStatusMessage: json.status_message ?? null,
    errorRows: hits.map((e) => ({
      datetime: e.datetime,
      function: e.function,
      error_code: e.error_code,
      error_message: e.error_message,
      taskId: e.id,
    })),
    totalRows: json.tasks?.[0]?.result?.length ?? 0,
  };
}

const organicUrl = "https://api.dataforseo.com/v3/serp/google/organic/live/advanced";
const backlinksUrl = "https://api.dataforseo.com/v3/backlinks/summary/live";

const profileQueries = [`${BUSINESS} ${COUNTRY_LABEL}`, DOMAIN];

const artifact: Record<string, unknown> = {
  domain: DOMAIN,
  windowUtc: { from: WINDOW_FROM, to: WINDOW_TO },
  ranAt: new Date().toISOString(),
};

artifact.userData = redactTaskSummary(
  "appendix/user_data",
  await api("GET", "https://api.dataforseo.com/v3/appendix/user_data"),
);

artifact.serpErrors = redactErrors(
  await api("POST", "https://api.dataforseo.com/v3/serp/errors", {
    tasks: [{ limit: 200, datetime_from: WINDOW_FROM, datetime_to: WINDOW_TO }],
  }),
);

artifact.backlinksErrors = redactErrors(
  await api("POST", "https://api.dataforseo.com/v3/backlinks/errors", {
    tasks: [{ limit: 200, datetime_from: WINDOW_FROM, datetime_to: WINDOW_TO }],
  }),
);

const live: unknown[] = [];
for (const keyword of profileQueries) {
  live.push(
    redactTaskSummary(
      `public-profile-search:${keyword}`,
      await api("POST", organicUrl, [
        {
          keyword,
          location_code: LOCATION_IL,
          language_code: "he",
          device: "mobile",
          os: "android",
          depth: 10,
          load_async_ai_overview: false,
          resolve_goto_urls: true,
        },
      ]),
    ),
  );
}

live.push(
  redactTaskSummary(
    "backlinks-summary",
    await api("POST", backlinksUrl, [
      { target: DOMAIN, include_subdomains: true, rank_scale: "one_hundred" },
    ]),
  ),
);
artifact.live = live;

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(artifact, null, 2));
console.log(JSON.stringify(artifact, null, 2));
console.error(`\nWrote ${OUT}`);