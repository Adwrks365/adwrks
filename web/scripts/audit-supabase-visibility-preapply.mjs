/**
 * Pre-apply checks for visibility-budget.sql on Adwrks Supabase only.
 * Requires: SUPABASE_URL (verified ref), SUPABASE_DB_URL or DATABASE_URL (postgres, not printed).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const dir = path.dirname(fileURLToPath(import.meta.url));
spawnSync(process.execPath, [path.join(dir, "verify-supabase-visibility-target.mjs")], {
  stdio: "inherit",
  env: process.env,
});

const dbUrl = process.env.VISIBILITY_SUPABASE_DB_URL?.trim() || process.env.DATABASE_URL?.trim();
if (!dbUrl) {
  console.error("SUPABASE_PREAPPLY missing_db_url (set VISIBILITY_SUPABASE_DB_URL or DATABASE_URL)");
  process.exit(1);
}

const sql = readFileSync(path.join(dir, "..", "supabase", "visibility-budget.sql"), "utf8");
if (/\bdrop\s+table\b/i.test(sql) || /\btruncate\b/i.test(sql)) {
  console.error("SUPABASE_PREAPPLY rejected_destructive_sql");
  process.exit(1);
}
if (!/create table if not exists public\.visibility_daily_ledger/i.test(sql)) {
  console.error("SUPABASE_PREAPPLY unexpected_sql_shape");
  process.exit(1);
}

const { Client } = await import("pg");
const client = new Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
await client.connect();

const rating = await client.query(
  `select count(*)::int as n from information_schema.tables
   where table_schema = 'public' and table_name like 'article_rating%'`,
);
if (rating.rows[0]?.n < 1) {
  console.warn("SUPABASE_PREAPPLY warn: no article_rating_* tables seen (confirm project)");
}

const visibilityExisting = await client.query(
  `select table_name from information_schema.tables
   where table_schema = 'public' and table_name like 'visibility_%'
   order by 1`,
);

const expectedNew = [
  "visibility_api_charges",
  "visibility_daily_ledger",
  "visibility_full_check_runs",
  "visibility_inflight_requests",
  "visibility_provider_daily",
  "visibility_result_cache",
  "visibility_tool_daily",
  "visibility_uncertain_charges",
  "visibility_user_daily",
];

const existing = visibilityExisting.rows.map((r) => r.table_name);
const missing = expectedNew.filter((t) => !existing.includes(t));
const additiveOnly = missing.length === expectedNew.length || missing.length === 0;

console.log("SUPABASE_PREAPPLY ok", {
  articleRatingTables: rating.rows[0]?.n,
  visibilityTablesPresent: existing.length,
  willCreate: missing.length,
  additiveOnly,
});

await client.end();