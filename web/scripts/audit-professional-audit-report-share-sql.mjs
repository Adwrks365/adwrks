/**
 * Static audit for professional-audit-report-share SQL package.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase");
const files = {
  preflight: "professional-audit-report-share-preflight.sql",
  install: "professional-audit-report-share-install.sql",
  verify: "professional-audit-report-share-verify.sql",
  rollback: "professional-audit-report-share-rollback.sql",
};

function read(name) {
  return readFileSync(path.join(root, name), "utf8");
}

const install = read(files.install);
const rollback = read(files.rollback);

for (const bad of [/delete\s+from\s+public\.agency_leads/i, /visibility_daily_ledger/i, /alter\s+table\s+public\.agency_check_runs/i]) {
  if (bad.test(install)) {
    console.error("SHARE_SQL_AUDIT_FAIL install touches forbidden object", bad);
    process.exit(1);
  }
}

if (!/set search_path = ''/i.test(install)) {
  console.error("SHARE_SQL_AUDIT_FAIL missing search_path hardening");
  process.exit(1);
}

if (!/enable row level security/i.test(install)) {
  console.error("SHARE_SQL_AUDIT_FAIL missing RLS");
  process.exit(1);
}

if (!/revoke all on table public\.professional_audit_report_share from anon/i.test(install)) {
  console.error("SHARE_SQL_AUDIT_FAIL anon not revoked on share table");
  process.exit(1);
}

if (!/token_hash/.test(install) || /raw_token/i.test(install)) {
  console.error("SHARE_SQL_AUDIT_FAIL token storage policy");
  process.exit(1);
}

if (!rollback.includes("professional_audit_report_delivery")) {
  console.error("SHARE_SQL_AUDIT_FAIL rollback must drop delivery table");
  process.exit(1);
}

console.log("PROFESSIONAL_AUDIT_REPORT_SHARE_SQL_AUDIT_OK", { files: Object.values(files) });