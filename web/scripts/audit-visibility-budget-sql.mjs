import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sqlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase", "visibility-budget.sql");
const sql = readFileSync(sqlPath, "utf8");

const required = [
  "visibility_day_lane_lock",
  "pg_advisory_xact_lock(hashtext('visibility_ledger:'",
  "revoke all on table public.visibility_daily_ledger",
  "grant execute on function public.visibility_reserve_micros",
  "visibility_reserve_full_check",
  "visibility_acquire_api_slot",
  "visibility_settle_full_check",
  "visibility_uncertain_charges",
  "release_not_allowed",
  "visibility_inflight_requests",
  "visibility_tool_daily",
  "visibility_reserve_provider_micros",
  "visibility_settle_provider_micros",
];

const missing = required.filter((needle) => !sql.includes(needle));
if (missing.length > 0) {
  console.error("VISIBILITY_SQL_AUDIT fail", missing);
  process.exit(1);
}
console.log("VISIBILITY_SQL_AUDIT ok");