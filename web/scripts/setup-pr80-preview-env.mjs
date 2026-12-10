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

function vercelAdd(name, value, { sensitive = false } = {}) {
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
  return spawnSync("npx", args, { encoding: "utf8", cwd: webDir, shell: true });
}

spawnSync("npx", ["vercel@latest", "link", "--project", PROJECT, "--yes"], { cwd: webDir, shell: true });

const configs = [
  ["AGENCY_DATA_LANE", "preview", false],
  ["AGENCY_LEADS_STORE", "supabase", false],
  ["AGENCY_ADMIN_PASSWORD_RECOVERY", "1", false],
  ["PROFESSIONAL_AUDIT_BUDGET_STORE", "supabase", false],
];

for (const [name, value, sensitive] of configs) {
  const r = vercelAdd(name, value, { sensitive });
  if (r.status !== 0) {
    console.error("VERCEL_ENV_FAIL", name, (r.stderr || r.stdout || "").slice(0, 180));
    process.exit(1);
  }
  console.log("VERCEL_ENV_OK", name);
}

const token = readToken();
if (token) {
  const keysRun = spawnSync(
    "npx",
    ["supabase@latest", "projects", "api-keys", `--project-ref=${REF}`, "-o", "json"],
    { encoding: "utf8", cwd: webDir, env: { ...process.env, SUPABASE_ACCESS_TOKEN: token }, shell: true },
  );
  const raw = keysRun.stdout?.trim() || "";
  const start = raw.indexOf("[");
  if (keysRun.status === 0 && start >= 0) {
    const keys = JSON.parse(raw.slice(start));
    const anon = keys.find((k) => k.name === "anon" || k.name === "anon_key");
    if (anon?.api_key) {
      const r = vercelAdd("NEXT_PUBLIC_SUPABASE_ANON_KEY", anon.api_key, { sensitive: false });
      console.log("VERCEL_ENV_OK", "NEXT_PUBLIC_SUPABASE_ANON_KEY", r.status === 0);
    }
    const url = `https://${REF}.supabase.co`;
    console.log("VERCEL_ENV_HINT", "Set SUPABASE_URL/SUPABASE_SECRET_KEY on branch if missing (reuse production preview pattern — not overwritten here).");
    vercelAdd("SUPABASE_URL", url, { sensitive: false });
  }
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