/**
 * Read-only QA preview leads audit (fixed 20 IDs). ADWRKS Supabase only.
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
  path.join(dir, "..", "supabase", "agency-admin-qa-preview-leads-verify.sql"),
  "utf8",
);

const tmpQ = path.join(tmpdir(), `adwrks-qa-leads-audit-${Date.now()}.sql`);
writeFileSync(tmpQ, sqlBody, "utf8");
const q = spawnSync(
  "npx",
  ["supabase@latest", "db", "query", `--remote=${EXPECTED_REF}`, "--read-only", "--yes", "-f", tmpQ],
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
  console.error("QA_LEADS_READONLY_AUDIT_FAIL", (q.stderr || q.stdout || "").slice(0, 800));
  process.exit(1);
}

console.log("QA_LEADS_READONLY_AUDIT_OUTPUT_BEGIN");
console.log((q.stdout || "").trim());
console.log("QA_LEADS_READONLY_AUDIT_OUTPUT_END");
console.log("QA_LEADS_READONLY_AUDIT_OK");