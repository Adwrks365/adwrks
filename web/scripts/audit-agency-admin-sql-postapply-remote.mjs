/**
 * Post-apply read-only audit on ADWRKS Supabase (ADWRKS_SUPABASE_ACCESS_TOKEN).
 */
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const EXPECTED_REF = "zdtdypwndphsytdsckto";
const EXPECTED_TABLES = [
  "agency_admin_profiles",
  "agency_leads",
  "agency_check_runs",
  "agency_login_attempts",
];
const EXPECTED_FUNCS = [
  "agency_admin_data_lane",
  "agency_admin_login_bump",
  "agency_admin_login_check",
  "agency_admin_login_clear",
  "agency_admin_login_prune",
  "agency_admin_role",
];

const dir = path.dirname(fileURLToPath(import.meta.url));

const pre = spawnSync(process.execPath, [path.join(dir, "verify-adwrks-supabase-token.mjs")], {
  stdio: "inherit",
});
if (pre.status !== 0) process.exit(pre.status ?? 1);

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

const token = readToken();
const sqlBody = readFileSync(
  path.join(dir, "..", "supabase", "agency-admin-phase-b1-postapply-audit.sql"),
  "utf8",
);

const tmpQ = path.join(tmpdir(), `adwrks-agency-postapply-${Date.now()}.sql`);
writeFileSync(tmpQ, sqlBody, "utf8");
const q = spawnSync(
  "npx",
  [
    "supabase@latest",
    "db",
    "query",
    `--remote=${EXPECTED_REF}`,
    "--read-only",
    "--yes",
    "-f",
    tmpQ,
  ],
  {
    encoding: "utf8",
    cwd: path.join(dir, ".."),
    env: { ...process.env, SUPABASE_ACCESS_TOKEN: token },
    shell: true,
  },
);
try {
  unlinkSync(tmpQ);
} catch {
  /* ignore */
}

if (q.status !== 0) {
  console.error("AGENCY_ADMIN_POSTAPPLY_FAIL", (q.stderr || q.stdout || "").slice(0, 800));
  process.exit(1);
}

const out = (q.stdout || "").trim();
console.log("AGENCY_ADMIN_POSTAPPLY_OUTPUT_BEGIN");
console.log(out);
console.log("AGENCY_ADMIN_POSTAPPLY_OUTPUT_END");

let audit = {};
try {
  const jsonStart = out.indexOf("{");
  const parsed = JSON.parse(out.slice(jsonStart));
  const row = parsed.rows?.[0]?.postapply_audit ?? parsed.rows?.[0];
  audit = typeof row === "string" ? JSON.parse(row) : row;
} catch {
  console.error("AGENCY_ADMIN_POSTAPPLY_PARSE_FAIL");
  process.exit(1);
}

const rls = audit.agency_rls ?? [];
const rlsOk =
  EXPECTED_TABLES.length === rls.length && rls.every((r) => r.rls === true);
const funcs = audit.agency_functions ?? [];
const funcsOk = EXPECTED_FUNCS.every((f) => funcs.includes(f));
const anon = audit.anon_table_privileges ?? {};
const anonOk = Object.values(anon).every((v) => v === false);
const loginRpcOk =
  audit.login_rpc_service_role === true && audit.login_rpc_anon === false;

const summary = {
  expectedRef: EXPECTED_REF,
  row_counts: audit.row_counts,
  agency_rls: rls,
  agency_functions: funcs,
  policy_count: (audit.agency_policies ?? []).length,
  env_lane_on_profiles: audit.env_lane_on_profiles,
  protected_table_count: audit.protected_table_count,
  checks: { rlsOk, funcsOk, anonOk, loginRpcOk, env_lane_on_profiles: audit.env_lane_on_profiles === true },
};

console.log("AGENCY_ADMIN_POSTAPPLY_SUMMARY", summary);

const ok = rlsOk && funcsOk && anonOk && loginRpcOk && audit.env_lane_on_profiles === true;
console.log(ok ? "AGENCY_ADMIN_POSTAPPLY_OK" : "AGENCY_ADMIN_POSTAPPLY_FAIL");
process.exit(ok ? 0 : 1);