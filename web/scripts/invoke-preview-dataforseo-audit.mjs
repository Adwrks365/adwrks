/**
 * Invoke preview-only audit route via `vercel curl` (no DataForSEO creds on disk).
 * Requires: DATAFORSEO_AUDIT_SECRET (gate token only), Preview env on Vercel with
 * DATAFORSEO_AUDIT_ENABLED=1 and DataForSEO credentials.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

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
  console.error("Set DATAFORSEO_AUDIT_SECRET (preview gate token, not DataForSEO password)");
  process.exit(1);
}

const base = deployment.replace(/\/$/, "");
const url = base.includes("/api/internal") ? base : `${base}/api/internal/dataforseo-audit`;

const args = [
  "curl",
  url,
  "--",
  "--request",
  "POST",
  "--silent",
  "--show-error",
  "--header",
  `Authorization: Bearer ${secret}`,
  "--header",
  "Content-Type: application/json",
  "--data",
  "{}",
];

const proc = spawnSync("npx", ["vercel", ...args], {
  cwd: WEB,
  encoding: "utf8",
  maxBuffer: 20 * 1024 * 1024,
});

if (proc.status !== 0) {
  console.error(proc.stderr || proc.stdout);
  process.exit(proc.status ?? 1);
}

let json;
try {
  json = JSON.parse(proc.stdout);
} catch {
  console.error("Non-JSON response:", proc.stdout.slice(0, 500));
  process.exit(1);
}

if (!json.ok) {
  console.error(json);
  process.exit(1);
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(json, null, 2));
console.log(`wrote ${OUT} spentUsd=${json.spentUsd}`);