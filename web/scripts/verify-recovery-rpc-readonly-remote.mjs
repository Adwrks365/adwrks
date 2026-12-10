/**
 * Read-only Supabase audit: recovery RPC grants + preview admin profile presence (no PII).
 * Project zdtdypwndphsytdsckto only. Does not apply SQL.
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
const rpcVerify = readFileSync(
  path.join(dir, "..", "supabase", "agency-admin-recovery-eligibility-rpc-verify.sql"),
  "utf8",
);

const extra = `
select jsonb_build_object(
  'preview_active_admin_profiles', (
    select count(*)::int from public.agency_admin_profiles p
    where p.env_lane = 'preview' and p.is_active = true and p.role in ('admin', 'manager')
  ),
  'prod_lane_profiles', (
    select count(*)::int from public.agency_admin_profiles where env_lane = 'prod'
  ),
  'agency_admin_profiles_rls_enabled', (
    select relrowsecurity from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = 'agency_admin_profiles'
  )
) as recovery_postinstall_audit;
`;

const sqlBody = `${rpcVerify}\n${extra}`;
const tmpQ = path.join(tmpdir(), `adwrks-recovery-rpc-verify-${Date.now()}.sql`);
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
  console.error("RECOVERY_RPC_READONLY_VERIFY_FAIL", (q.stderr || q.stdout || "").slice(0, 800));
  process.exit(1);
}

console.log("RECOVERY_RPC_READONLY_VERIFY_OUTPUT_BEGIN");
console.log((q.stdout || "").trim());
console.log("RECOVERY_RPC_READONLY_VERIFY_OUTPUT_END");
console.log("RECOVERY_RPC_READONLY_VERIFY_OK");