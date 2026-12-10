/**
 * Verifies ADWRKS Supabase access token (no secrets printed).
 * Reads ADWRKS_SUPABASE_ACCESS_TOKEN from User/Machine env or process.env.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_REF = "zdtdypwndphsytdsckto";
const FORBIDDEN_REF = "ynpdtbgmbunntckqmcaf";

function readWindowsEnv(name) {
  if (process.platform !== "win32") return process.env[name]?.trim() || "";
  for (const scope of ["User", "Machine", "Process"]) {
    const r = spawnSync(
      "powershell",
      ["-NoProfile", "-Command", `[Environment]::GetEnvironmentVariable('${name}','${scope}')`],
      { encoding: "utf8" },
    );
    const v = r.stdout?.trim();
    if (v) return v;
  }
  return "";
}

const token = readWindowsEnv("ADWRKS_SUPABASE_ACCESS_TOKEN") || process.env.ADWRKS_SUPABASE_ACCESS_TOKEN?.trim();
if (!token) {
  console.error("ADWRKS_TOKEN_VERIFY missing_ADWRKS_SUPABASE_ACCESS_TOKEN");
  process.exit(1);
}

console.log("ADWRKS_TOKEN_VERIFY present", { length: token.length });

const list = spawnSync("npx", ["supabase@latest", "projects", "list", "-o", "json"], {
  encoding: "utf8",
  cwd: path.join(path.dirname(fileURLToPath(import.meta.url)), ".."),
  env: { ...process.env, SUPABASE_ACCESS_TOKEN: token },
  shell: true,
});

const raw = list.stdout?.trim() || "";
const start = raw.indexOf("[");
const err = (list.stderr || "").slice(0, 200);
if (list.status !== 0 || start < 0) {
  console.error("ADWRKS_TOKEN_VERIFY cli_failed", { status: list.status, stderr: err });
  process.exit(1);
}

let projects;
try {
  projects = JSON.parse(raw.slice(start));
} catch {
  console.error("ADWRKS_TOKEN_VERIFY parse_failed");
  process.exit(1);
}

const refs = projects.map((p) => p.ref ?? p.id).filter(Boolean);
const hasAdwrks = refs.includes(EXPECTED_REF);
const hasNex = refs.includes(FORBIDDEN_REF);

console.log("ADWRKS_TOKEN_VERIFY projects", {
  count: refs.length,
  refs: refs.map((r) => (r === EXPECTED_REF ? r : `${r.slice(0, 6)}…`)),
  hasAdwrksRef: hasAdwrks,
  nexestateListed: hasNex,
});

if (!hasAdwrks) {
  console.error("ADWRKS_TOKEN_VERIFY fail_ref_missing", { expectedRef: EXPECTED_REF });
  process.exit(1);
}

console.log("ADWRKS_TOKEN_VERIFY OK", { expectedRef: EXPECTED_REF, host: `${EXPECTED_REF}.supabase.co` });