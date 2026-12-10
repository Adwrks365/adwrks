import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sqlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase", "agency-admin-phase-b1.sql");
const sql = readFileSync(sqlPath, "utf8");

const required = [
  "agency_admin_profiles",
  "agency_leads",
  "agency_check_runs",
  "agency_login_attempts",
  "enable row level security",
  "agency_admin_role()",
  "agency_leads_admin_all",
  "agency_leads_manager_read",
  "revoke all on table public.agency_leads from anon",
  "idempotency_key text unique",
  "data_lane text not null default 'prod'",
  "is_active boolean",
  "agency_admin_login_check",
  "agency_admin_login_bump",
  "agency_admin_data_lane()",
  "env_lane text not null default 'prod'",
  "agency_admin_login_prune",
  "agency_profiles_no_self_update",
];

const sqlBody = sql
  .split("\n")
  .filter((line) => !line.trim().startsWith("--"))
  .join("\n");

const forbidden = [
  "visibility_daily_ledger",
  "visibility_reserve_micros",
  "alter table public.article_rating",
  "drop table public.visibility",
  "public_scan_",
];

const missing = required.filter((needle) => !sql.includes(needle));
const touched = forbidden.filter((needle) => sqlBody.toLowerCase().includes(needle.toLowerCase()));
if (missing.length > 0 || touched.length > 0) {
  console.error("AGENCY_ADMIN_SQL_AUDIT fail", { missing, touched });
  process.exit(1);
}
console.log("AGENCY_ADMIN_SQL_AUDIT ok");