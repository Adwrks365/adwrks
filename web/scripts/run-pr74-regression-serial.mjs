/**
 * Serial PR #74 public regression against local Node 22 prod server.
 * Prereq: node scripts/production-build-node20-docker.mjs
 *        node scripts/production-serve-node22-docker.mjs  (separate terminal)
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertQaBaseReachable } from "./qa-fetch-guard.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3458";
process.env.QA_BASE_URL = BASE;
if (!process.env.QA_LOOPBACK_ORIGIN) {
  process.env.QA_LOOPBACK_ORIGIN = "http://127.0.0.1:3000";
}

await assertQaBaseReachable(BASE);

const steps = [
  ["qa-google-tags-queue.mts", ["npx", "tsx", "scripts/qa-google-tags-queue.mts"]],
  ["qa-pr73-preview-smoke.mjs", ["node", "scripts/qa-pr73-preview-smoke.mjs"]],
  ["qa-pr73-public-tools.mjs", ["node", "scripts/qa-pr73-public-tools.mjs"]],
  ["qa-pr73-hub-filter.mjs", ["npx", "tsx", "scripts/qa-pr73-hub-filter.mjs"]],
  ["qa-pr76-console.mjs", ["node", "scripts/qa-pr76-console.mjs"]],
  ["qa-wave2-security.mjs", ["node", "scripts/qa-wave2-security.mjs"]],
  ["qa-wave2-scan-api.mjs", ["node", "scripts/qa-wave2-scan-api.mjs"]],
  ["public-wave2-scan-pg.integration.mjs", ["node", "scripts/public-wave2-scan-pg.integration.mjs"]],
  ["visibility-budget-pg.integration.mjs", ["node", "scripts/visibility-budget-pg.integration.mjs"]],
  ["qa-pr68-site-check-smoke.mjs", ["node", "scripts/qa-pr68-site-check-smoke.mjs"]],
  ["qa-google-tags-e2e.mjs", ["node", "scripts/qa-google-tags-e2e.mjs"]],
  ["qa-pr76-visual-full.mjs", ["node", "scripts/qa-pr76-visual-full.mjs"]],
];

let failed = 0;
for (const [name, cmd] of steps) {
  console.log("\n=== REGRESSION:", name, "===");
  const r = spawnSync(cmd[0], cmd.slice(1), { cwd: root, stdio: "inherit", shell: true, env: process.env });
  if (r.status !== 0) {
    console.error("REGRESSION_FAIL", name, "exit", r.status);
    failed++;
  } else {
    console.log("REGRESSION_PASS", name);
  }
}

if (failed) {
  console.error("PR74_REGRESSION_SERIAL_FAIL", { failed, total: steps.length });
  process.exit(1);
}
console.log("PR74_REGRESSION_SERIAL_OK", steps.length);