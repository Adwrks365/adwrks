/**
 * Orchestrate preview audit (locations + 5 scenarios, budget cap, no retries).
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { assembleDataForSeoAuditResult } from "../src/lib/search-visibility/dataforseo-audit-run";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const WEB = join(SCRIPT_DIR, "..");
const OUT = join(WEB, "..", "migration-audit/site-check/dataforseo-diag/audit-response.json");

const deployment =
  process.env.VERCEL_PREVIEW_URL?.trim() ||
  process.env.DATAFORSEO_AUDIT_PREVIEW_URL?.trim();
const secret = process.env.DATAFORSEO_AUDIT_SECRET?.trim();

if (!deployment) {
  console.error("Set VERCEL_PREVIEW_URL or DATAFORSEO_AUDIT_PREVIEW_URL");
  process.exit(1);
}
if (!secret) {
  console.error("Set DATAFORSEO_AUDIT_SECRET (gate token only)");
  process.exit(1);
}

const base = deployment.replace(/\/$/, "");
const url = `${base}/api/internal/dataforseo-audit/`;

function callApi(payload: Record<string, unknown>) {
  const proc = spawnSync(
    "npx",
    [
      "vercel",
      "curl",
      url,
      "--json",
      "--",
      "--request",
      "POST",
      "--silent",
      "--show-error",
      "--max-time",
      "280",
      "--header",
      `Authorization: Bearer ${secret}`,
      "--header",
      "Content-Type: application/json",
      "--data",
      JSON.stringify(payload),
    ],
    { cwd: WEB, encoding: "utf8", maxBuffer: 25 * 1024 * 1024 },
  );
  if (proc.status !== 0) {
    throw new Error(proc.stderr || proc.stdout || "vercel_curl_failed");
  }
  const raw = proc.stdout.trim();
  try {
    const wrapped = JSON.parse(raw) as { response?: string };
    if (typeof wrapped.response === "string") {
      return JSON.parse(wrapped.response) as Record<string, unknown>;
    }
  } catch {
    /* plain body */
  }
  return JSON.parse(raw) as Record<string, unknown>;
}

const ranAt = new Date().toISOString();
const locRes = callApi({ step: "locations" }) as {
  ok: boolean;
  locations: Parameters<typeof assembleDataForSeoAuditResult>[0]["locations"];
  scenarioIds: string[];
  budgetUsdMax: number;
};
if (!locRes.ok) {
  console.error(locRes);
  process.exit(1);
}

let spentUsd = 0;
const comparisonRows: Parameters<typeof assembleDataForSeoAuditResult>[0]["comparisonRows"] = [];
for (const scenarioId of locRes.scenarioIds) {
  if (spentUsd >= locRes.budgetUsdMax) break;
  const res = callApi({ step: "scenario", scenarioId, spentUsd }) as {
    ok: boolean;
    comparisonRow: (typeof comparisonRows)[0];
    costUsd: number;
    spentUsd: number;
  };
  if (!res.ok) {
    console.error(res);
    process.exit(1);
  }
  comparisonRows.push(res.comparisonRow);
  spentUsd = res.spentUsd;
  console.log(`scenario ${scenarioId} cost=${res.costUsd} spent=${spentUsd}`);
}

const final = assembleDataForSeoAuditResult({
  ranAt,
  locations: locRes.locations,
  comparisonRows,
});

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(final, null, 2));
console.log(`wrote ${OUT} totalSpent=${final.spentUsd}`);