/**
 * Run npm ci + production build inside Node 20 Docker (no global Node change).
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
/** Default Node 22 LTS: satisfies web engines (<26) and @supabase/supabase-js (>=22). */
const nodeImage = process.env.ADWRKS_BUILD_NODE_IMAGE || "node:22.13.1-bookworm-slim";
const nodeModulesVol = process.env.ADWRKS_BUILD_NODE_MODULES_VOL || "adwrks-web-build-node-modules";
const nextCacheVol = process.env.ADWRKS_BUILD_NEXT_VOL || "adwrks-web-build-next-cache";

const inner =
  "npm ci --include=dev && npm run typecheck && NODE_ENV=production VERCEL_ENV=production npm run build";
const run = spawnSync(
  "docker",
  [
    "run",
    "--rm",
    "-v",
    `${webRoot}:/app`,
    "-v",
    `${nodeModulesVol}:/app/node_modules`,
    "-v",
    `${nextCacheVol}:/app/.next`,
    "-w",
    "/app",
    "-e",
    "NODE_ENV=development",
    "-e",
    "CI=1",
    nodeImage,
    "bash",
    "-lc",
    inner,
  ],
  { encoding: "utf8", stdio: "inherit" },
);

if (run.status !== 0) {
  console.error("PRODUCTION_BUILD_DOCKER_FAIL");
  process.exit(run.status ?? 1);
}
console.log("PRODUCTION_BUILD_DOCKER_OK", nodeImage);