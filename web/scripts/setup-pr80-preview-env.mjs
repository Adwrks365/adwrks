/**
 * PR #80 Preview env (branch-specific only). Does not print secrets. Reuses existing keys when present.
 */
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REF = "zdtdypwndphsytdsckto";
const PROJECT = "prj_Dire1pDrvlntJZUJ2mSko54FxnYY";
const BRANCH = "feat/phase-b2-professional-audit-foundation";
const webDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function readToken() {
  if (process.platform === "win32") {
    for (const scope of ["User", "Machine", "Process"]) {
      const r = spawnSync(
        "powershell",
        ["-NoProfile", "-Command", `[Environment]::GetEnvironmentVariable('ADWRKS_SUPABASE_ACCESS_TOKEN','${scope}')`],
        { encoding: "utf8" },
      );
      const v = r.stdout?.trim();
      if (v) return v;
    }
  }
  return process.env.ADWRKS_SUPABASE_ACCESS_TOKEN?.trim() || "";
}

function vercelAdd(name, value, { sensitive = false, config = false } = {}) {
  const args = [
    "vercel@latest",
    "env",
    "add",
    name,
    "--environment",
    "preview",
    "--git-branch",
    BRANCH,
    "--project",
    PROJECT,
    "--value",
    value,
    "--yes",
    "--force",
  ];
  if (sensitive) args.push("--sensitive");
  else if (config) args.push("--no-sensitive");
  return spawnSync("npx", args, { encoding: "utf8", cwd: webDir, shell: true });
}

spawnSync("npx", ["vercel@latest", "link", "--project", PROJECT, "--yes"], { cwd: webDir, shell: true });

const configs = [
  ["AGENCY_DATA_LANE", "preview", { config: true }],
  ["AGENCY_LEADS_STORE", "supabase", { config: true }],
  ["AGENCY_ADMIN_PASSWORD_RECOVERY", "1", { config: true }],
  ["PROFESSIONAL_AUDIT_BUDGET_STORE", "supabase", { config: true }],
];

for (const [name, value, opts] of configs) {
  const r = vercelAdd(name, value, opts);
  if (r.status !== 0) {
    console.error("VERCEL_ENV_FAIL", name, (r.stderr || r.stdout || "").slice(0, 180));
    process.exit(1);
  }
  console.log("VERCEL_ENV_OK", name);
}

const token = readToken();
if (!token) {
  console.error("VERCEL_ENV_FAIL missing_ADWRKS_SUPABASE_ACCESS_TOKEN");
  process.exit(1);
}
const keysRun = spawnSync(
  "npx",
  ["supabase@latest", "projects", "api-keys", `--project-ref=${REF}`, "-o", "json"],
  { encoding: "utf8", cwd: webDir, env: { ...process.env, SUPABASE_ACCESS_TOKEN: token }, shell: true },
);
const raw = keysRun.stdout?.trim() || "";
const start = raw.indexOf("[");
if (keysRun.status !== 0 || start < 0) {
  console.error("SUPABASE_KEYS_FAIL", (keysRun.stderr || "").slice(0, 200));
  process.exit(1);
}
const keys = JSON.parse(raw.slice(start));
const anon = keys.find((k) => k.name === "anon" || k.name === "anon_key");
if (!anon?.api_key) {
  console.error("SUPABASE_KEYS_FAIL no_anon");
  process.exit(1);
}
const url = `https://${REF}.supabase.co`;

const urlRun = vercelAdd("SUPABASE_URL", url, { config: true });
if (urlRun.status !== 0) {
  console.error("VERCEL_ENV_FAIL SUPABASE_URL");
  process.exit(1);
}
console.log("VERCEL_ENV_OK", "SUPABASE_URL");

const anonRun = vercelAdd("NEXT_PUBLIC_SUPABASE_ANON_KEY", anon.api_key, { config: true });
if (anonRun.status !== 0) {
  console.error("VERCEL_ENV_FAIL NEXT_PUBLIC_SUPABASE_ANON_KEY");
  process.exit(1);
}
console.log("VERCEL_ENV_OK", "NEXT_PUBLIC_SUPABASE_ANON_KEY");

/** Server APIs use service role; inherit global Preview secret or set branch copy from API (not printed). */
const service = keys.find((k) => k.name === "service_role" || k.name === "service_role_key");
if (service?.api_key) {
  const secRun = vercelAdd("SUPABASE_SECRET_KEY", service.api_key, { sensitive: true });
  console.log("VERCEL_ENV_OK", "SUPABASE_SECRET_KEY", secRun.status === 0);
}

function readLocalEnvKey(name) {
  const envPath = path.join(webDir, ".env.local");
  if (!existsSync(envPath)) return "";
  const re = new RegExp(`^${name}=(.+)$`, "m");
  const m = readFileSync(envPath, "utf8").match(re);
  return m?.[1]?.trim().replace(/^["']|["']$/g, "") || "";
}

function readPsiKey() {
  const fromEnv = process.env.ADWRKS_PAGESPEED_FOR_PREVIEW_SETUP?.trim();
  if (fromEnv && fromEnv.length > 10) return fromEnv;
  const local = readLocalEnvKey("PAGESPEED_API_KEY");
  if (local) return local;
  const sibling = path.join(webDir, "..", "..", "adwrks-wordpress-migration", "web", ".env.local");
  if (existsSync(sibling)) {
    const re = /^PAGESPEED_API_KEY=(.+)$/m;
    const m = readFileSync(sibling, "utf8").match(re);
    const v = m?.[1]?.trim().replace(/^["']|["']$/g, "") || "";
    if (v) return v;
  }
  return "";
}

const psiKey = readPsiKey();
if (psiKey) {
  const r = vercelAdd("PAGESPEED_API_KEY", psiKey, { sensitive: true });
  console.log("VERCEL_ENV_OK", "PAGESPEED_API_KEY", r.status === 0);
} else {
  console.log("VERCEL_ENV_SKIP", "PAGESPEED_API_KEY", "not_in_env_local");
}

console.log("PR80_PREVIEW_ENV_SETUP_DONE", { branch: BRANCH, project: PROJECT });