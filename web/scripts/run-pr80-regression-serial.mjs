/**
 * PR #80 serial regression — current branch prod build served locally (Node 22 Docker).
 * Prereq: npm run build:docker && QA_SERVE running on QA_BASE_URL (default :3458).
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
  ["audit-professional-audit-sql-package.mjs", ["node", "scripts/audit-professional-audit-sql-package.mjs"]],
  ["professional-audit-b2.3-pg.integration.mjs", ["node", "scripts/professional-audit-b2.3-pg.integration.mjs"]],
  ["professional-audit-unit", ["npm", "run", "test:professional-audit-unit"]],
  ["contact-api-leads.e2e.mjs", ["npx", "tsx", "scripts/contact-api-leads.e2e.mjs"]],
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
  console.log("\n=== PR80 REGRESSION:", name, "===");
  const r = spawnSync(cmd[0], cmd.slice(1), {
    cwd: root,
    stdio: "inherit",
    shell: true,
    env: {
      ...process.env,
      PROFESSIONAL_AUDIT_PG_URL: process.env.PROFESSIONAL_AUDIT_PG_URL || "postgresql://postgres:postgres@127.0.0.1:5436/postgres",
    },
  });
  if (r.status !== 0) {
    console.error("PR80_REGRESSION_FAIL", name, "exit", r.status);
    failed++;
  } else {
    console.log("PR80_REGRESSION_PASS", name);
  }
}

if (failed) {
  console.error("PR80_REGRESSION_SERIAL_FAIL", { failed, total: steps.length });
  process.exit(1);
}
console.log("PR80_REGRESSION_SERIAL_OK", steps.length);