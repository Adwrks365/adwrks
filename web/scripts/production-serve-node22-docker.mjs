/**
 * Start production Next server in Node 22 Docker (port 3458 on host).
 * Requires prior: node scripts/production-build-node20-docker.mjs
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const nodeImage = process.env.ADWRKS_BUILD_NODE_IMAGE || "node:22.13.1-bookworm-slim";
const nodeModulesVol = process.env.ADWRKS_BUILD_NODE_MODULES_VOL || "adwrks-web-build-node-modules";
const nextCacheVol = process.env.ADWRKS_BUILD_NEXT_VOL || "adwrks-web-build-next-cache";
const port = process.env.QA_SERVE_PORT || "3458";

const child = spawn(
  "docker",
  [
    "run",
    "--rm",
    "-p",
    `${port}:3000`,
    "-v",
    `${webRoot}:/app`,
    "-v",
    `${nodeModulesVol}:/app/node_modules`,
    "-v",
    `${nextCacheVol}:/app/.next`,
    "-w",
    "/app",
    "-e",
    "NODE_ENV=production",
    "-e",
    "VERCEL_ENV=production",
    "-e",
    "HOSTNAME=0.0.0.0",
    "-e",
    "PORT=3000",
    nodeImage,
    "bash",
    "-lc",
    "npm run start -- -p 3000",
  ],
  { stdio: "inherit" },
);

child.on("exit", (code) => process.exit(code ?? 1));