/**
 * Pre-apply read-only audit on ADWRKS Supabase (ADWRKS_SUPABASE_ACCESS_TOKEN).
 * Does not mutate the database.
 */
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const EXPECTED_REF = "zdtdypwndphsytdsckto";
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
        ["-NoProfile", "-Command", `[Environment]::GetEnvironmentVariable('ADWRKS_SUPABASE_ACCESS_TOKEN','${scope}')`],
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
  path.join(dir, "..", "supabase", "agency-admin-phase-b1-preapply-audit.sql"),
  "utf8",
);

const tmpQ = path.join(tmpdir(), `adwrks-agency-preapply-${Date.now()}.sql`);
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
});
try {
  unlinkSync(tmpQ);
} catch {
  /* ignore */
}

if (q.status !== 0) {
  console.error("AGENCY_ADMIN_READONLY_PRE_FAIL", (q.stderr || q.stdout || "").slice(0, 600));
  process.exit(1);
}

const out = (q.stdout || "").trim();
console.log("AGENCY_ADMIN_READONLY_PRE_OUTPUT_BEGIN");
console.log(out);
console.log("AGENCY_ADMIN_READONLY_PRE_OUTPUT_END");

let audit = {};
try {
  const jsonStart = out.indexOf("{");
  const parsed = JSON.parse(out.slice(jsonStart));
  const row = parsed.rows?.[0]?.preapply_audit ?? parsed.rows?.[0];
  audit = typeof row === "string" ? JSON.parse(row) : row;
} catch {
  console.error("AGENCY_ADMIN_READONLY_PRE_PARSE_FAIL");
  process.exit(1);
}

console.log("AGENCY_ADMIN_READONLY_PRE_SUMMARY", {
  expectedRef: EXPECTED_REF,
  agencyTables: audit.agency_tables ?? [],
  agencyFunctions: audit.agency_functions ?? [],
  protectedTableCount: audit.protected_table_count,
  agencyRls: audit.agency_rls ?? [],
});

console.log("AGENCY_ADMIN_READONLY_PRE_OK");