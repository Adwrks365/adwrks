/**
 * Isolated Postgres RLS smoke for agency-admin-phase-b1.sql (not ADWRKS production).
 * Requires TEST_DATABASE_URL (local/docker only).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const url = process.env.TEST_DATABASE_URL?.trim();
if (!url || /supabase\.co/i.test(url)) {
  console.log("AGENCY_ADMIN_PG_SKIP no_safe_test_database_url");
  process.exit(0);
}

const sqlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase", "agency-admin-phase-b1.sql");
const sql = readFileSync(sqlPath, "utf8");

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query("drop schema if exists public cascade");
  await client.query("create schema public");
  await client.query("create schema if not exists auth");
  await client.query("create table if not exists auth.users (id uuid primary key)");
  for (const role of ["anon", "authenticated", "service_role"]) {
    await client.query(`do $$ begin create role ${role} nologin; exception when duplicate_object then null; end $$`);
  }
  await client.query(sql);

  const anonDenied = await client.query(
    "select has_table_privilege('anon', 'public.agency_leads', 'select') as ok",
  );
  if (anonDenied.rows[0]?.ok) throw new Error("anon_should_not_select_leads");

  console.log("AGENCY_ADMIN_PG_INTEGRATION_OK");
} finally {
  await client.end();
}