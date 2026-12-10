/**
 * Read-only verification queries for agency-admin schema (post-apply on isolated/approved env).
 * Does not mutate data. Set VERIFY_DATABASE_URL (never production without approval).
 */
import pg from "pg";

const url = process.env.VERIFY_DATABASE_URL?.trim();
if (!url) {
  console.log("AGENCY_ADMIN_VERIFY_SKIP no VERIFY_DATABASE_URL");
  process.exit(0);
}
if (/supabase\.co/i.test(url) && process.env.ALLOW_ADWRKS_LIVE_VERIFY !== "1") {
  console.error("AGENCY_ADMIN_VERIFY_BLOCKED live_supabase_requires_ALLOW_ADWRKS_LIVE_VERIFY");
  process.exit(1);
}

const checks = [
  {
    name: "tables_present",
    sql: `select count(*)::int as c from information_schema.tables
      where table_schema = 'public' and table_name in
      ('agency_admin_profiles','agency_leads','agency_check_runs','agency_login_attempts')`,
    expect: (r) => r.rows[0]?.c === 4,
  },
  {
    name: "rls_enabled",
    sql: `select count(*)::int as c from pg_tables
      where schemaname = 'public' and tablename like 'agency_%' and rowsecurity = true`,
    expect: (r) => r.rows[0]?.c >= 4,
  },
  {
    name: "anon_no_leads_select",
    sql: `select has_table_privilege('anon', 'public.agency_leads', 'select') as ok`,
    expect: (r) => r.rows[0]?.ok === false,
  },
  {
    name: "lane_function",
    sql: `select proname from pg_proc join pg_namespace n on n.oid = pronamespace
      where n.nspname = 'public' and proname = 'agency_admin_data_lane'`,
    expect: (r) => r.rows.length === 1,
  },
];

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  for (const check of checks) {
    const res = await client.query(check.sql);
    if (!check.expect(res)) {
      console.error("AGENCY_ADMIN_VERIFY_FAIL", check.name);
      process.exit(1);
    }
    console.log("AGENCY_ADMIN_VERIFY_OK", check.name);
  }
} finally {
  await client.end();
}