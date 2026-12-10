/**
 * PR #74 final technical verification (no full public regression).
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const steps = [
  ["contact-api-leads.e2e", ["npx", "--yes", "tsx", "scripts/contact-api-leads.e2e.mjs"]],
  ["login-rate-limit-pg.integration", ["node", "scripts/login-rate-limit-pg.integration.mjs"]],
];

let failed = 0;
for (const [name, cmd] of steps) {
  console.log("\n=== FINAL_TECH:", name, "===");
  const r = spawnSync(cmd[0], cmd.slice(1), { cwd: root, stdio: "inherit", shell: true, env: process.env });
  if (r.status !== 0) {
    console.error("FINAL_TECH_FAIL", name);
    failed += 1;
  }
}

if (failed) process.exit(1);
console.log("PR74_FINAL_TECH_VERIFICATION_OK", steps.length);