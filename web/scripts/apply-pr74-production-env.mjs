/**
 * Apply PR #74 production env vars to Vercel (adwrks/adwrks only).
 * Does not print secret values. Requires ADWRKS_SUPABASE_ACCESS_TOKEN for anon key.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const EXPECTED_PROJECT = "prj_Dire1pDrvlntJZUJ2mSko54FxnYY";
const REF = "zdtdypwndphsytdsckto";
const webRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const projectJson = path.join(webRoot, ".vercel", "project.json");
const linked = JSON.parse(readFileSync(projectJson, "utf8"));
if (linked.projectId !== EXPECTED_PROJECT) {
  console.error("VERCEL_ENV_BLOCKED wrong_project_id", linked.projectId);
  process.exit(1);
}
console.log("VERCEL_ENV_PROJECT_OK", linked.projectName, linked.projectId);

function readToken() {
  if (process.platform === "win32") {
    for (const scope of ["User", "Machine", "Process"]) {
      const r = spawnSync(
        "powershell",
        [
          "-NoProfile",
          "-Command",
          `[Environment]::GetEnvironmentVariable('ADWRKS_SUPABASE_ACCESS_TOKEN','${scope}')`,
        ],
        { encoding: "utf8" },
      );
      const v = r.stdout?.trim();
      if (v) return v;
    }
  }
  return process.env.ADWRKS_SUPABASE_ACCESS_TOKEN?.trim() || "";
}

async function fetchAnonKey() {
  const token = readToken();
  if (!token) throw new Error("missing_ADWRKS_SUPABASE_ACCESS_TOKEN");
  const res = await fetch(`https://api.supabase.com/v1/projects/${REF}/api-keys`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`api_keys_${res.status}`);
  const keys = await res.json();
  const anon =
    keys.find((k) => k.name === "anon") ??
    keys.find((k) => String(k.name).includes("anon")) ??
    keys.find((k) => k.type === "legacy" && !String(k.name).includes("service"));
  if (!anon?.api_key) throw new Error("anon_key_not_found");
  return anon.api_key;
}

function listProdEnvNames() {
  const r = spawnSync("npx", ["vercel@latest", "env", "ls", "--environment", "production"], {
    cwd: webRoot,
    encoding: "utf8",
    shell: true,
  });
  const names = new Set();
  for (const line of (r.stdout || "").split("\n")) {
    const m = line.match(/^\s+([A-Z0-9_]+)\s+/);
    if (m) names.add(m[1]);
  }
  return names;
}

function addProdEnv(name, value, force = false) {
  const args = [
    "vercel@latest",
    "env",
    "add",
    name,
    "--environment",
    "production",
    "--value",
    value,
    "--yes",
  ];
  if (name.startsWith("NEXT_PUBLIC_")) args.push("--no-sensitive");
  else args.push("--type", "config");
  if (force) args.push("--force");
  const r = spawnSync("npx", args, {
    cwd: webRoot,
    encoding: "utf8",
    shell: true,
    stdio: ["pipe", "pipe", "pipe"],
  });
  if (r.status !== 0) {
    console.error("VERCEL_ENV_ADD_FAIL", name, (r.stderr || r.stdout || "").slice(0, 200));
    return false;
  }
  console.log("VERCEL_ENV_ADD_OK", name);
  return true;
}

const STATIC = {
  AGENCY_DATA_LANE: "prod",
  AGENCY_LEADS_STORE: "supabase",
  AGENCY_ADMIN_PASSWORD_RECOVERY: "1",
  AGENCY_ADMIN_PASSWORD_RECOVERY_PROD: "1",
};

const existing = listProdEnvNames();
const anonKey = await fetchAnonKey();
const toSet = { ...STATIC, NEXT_PUBLIC_SUPABASE_ANON_KEY: anonKey };

let failed = 0;
for (const [name, value] of Object.entries(toSet)) {
  const has = existing.has(name);
  const ok = addProdEnv(name, value, has);
  if (!ok) failed += 1;
}

const verify = listProdEnvNames();
for (const name of Object.keys(toSet)) {
  console.log("VERCEL_ENV_PRESENT", name, verify.has(name) ? "yes" : "MISSING");
}

if (failed) process.exit(1);
console.log("PR74_PRODUCTION_ENV_APPLY_OK");