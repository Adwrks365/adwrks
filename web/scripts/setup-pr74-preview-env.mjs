/**
 * Set PR #74 Preview env on Vercel (feat/phase-b1-admin-foundation). Does not print secrets.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REF = "zdtdypwndphsytdsckto";
const PROJECT = "prj_Dire1pDrvlntJZUJ2mSko54FxnYY";
const BRANCH = "feat/phase-b1-admin-foundation";
const dir = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.join(dir, "..");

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
  const r = spawnSync("npx", args, { encoding: "utf8", cwd: webDir, shell: true });
  if (r.status !== 0) {
    console.error("VERCEL_ENV_FAIL", name, (r.stderr || r.stdout || "").slice(0, 200));
    process.exit(1);
  }
  console.log("VERCEL_ENV_OK", name);
}

const token = readToken();
const keysRun = spawnSync(
  "npx",
  ["supabase@latest", "projects", "api-keys", `--project-ref=${REF}`, "-o", "json"],
  {
    encoding: "utf8",
    cwd: webDir,
    env: { ...process.env, SUPABASE_ACCESS_TOKEN: token },
    shell: true,
  },
);
const raw = keysRun.stdout?.trim() || "";
const start = raw.indexOf("[");
if (keysRun.status !== 0 || start < 0) {
  console.error("SUPABASE_KEYS_FAIL", keysRun.stderr?.slice(0, 200));
  process.exit(1);
}
const keys = JSON.parse(raw.slice(start));
const anon = keys.find((k) => k.name === "anon" || k.name === "anon_key");
if (!anon?.api_key) {
  console.error("SUPABASE_KEYS_FAIL no_anon");
  process.exit(1);
}

vercelAdd("AGENCY_DATA_LANE", "preview", { config: true });
vercelAdd("AGENCY_ADMIN_PASSWORD_RECOVERY", "1", { config: true });
vercelAdd("AGENCY_LEADS_STORE", "supabase", { config: true });
vercelAdd("NEXT_PUBLIC_SUPABASE_ANON_KEY", anon.api_key, { config: true });

console.log("PR74_PREVIEW_ENV_SETUP_DONE", {
  branch: BRANCH,
  project: PROJECT,
  vars: [
    "AGENCY_DATA_LANE",
    "AGENCY_ADMIN_PASSWORD_RECOVERY",
    "AGENCY_LEADS_STORE",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  ],
});