/**
 * Apply public-wave2-scan-quota.sql to verified Adwrks DB only.
 * Usage: node scripts/audit-supabase-public-scan-preapply.mjs && node scripts/apply-public-scan-quota-sql.mjs
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const dir = path.dirname(fileURLToPath(import.meta.url));
const pre = spawnSync(process.execPath, [path.join(dir, "audit-supabase-public-scan-preapply.mjs")], {
  stdio: "inherit",
  env: process.env,
});
if (pre.status !== 0) process.exit(pre.status ?? 1);

const dbUrl = process.env.VISIBILITY_SUPABASE_DB_URL?.trim() || process.env.DATABASE_URL?.trim();
if (!dbUrl) {
  console.error("PUBLIC_SCAN_SQL_APPLY missing_db_url");
  process.exit(1);
}

const sqlPath = path.join(dir, "..", "supabase", "public-wave2-scan-quota.sql");
const sql = readFileSync(sqlPath, "utf8");

const { Client } = await import("pg");
const client = new Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
await client.connect();
await client.query(sql);
await client.end();
console.log("PUBLIC_SCAN_SQL_APPLY ok", { bytes: sql.length });