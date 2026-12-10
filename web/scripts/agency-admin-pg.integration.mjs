/**
 * Isolated Postgres RLS + lane tests for agency-admin-phase-b1.sql (never supabase.co prod).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const sqlPath = path.join(scriptDir, "..", "supabase", "agency-admin-phase-b1.sql");
const grantSqlPath = path.join(
  scriptDir,
  "..",
  "supabase",
  "agency-admin-phase-b1-service-role-leads-grant.sql",
);

async function loadPg() {
  try {
    return await import("pg");
  } catch {
    console.error("AGENCY_ADMIN_PG_SKIP install pg devDependency");
    process.exit(2);
  }
}

function maybeStartDocker() {
  if (process.env.AGENCY_ADMIN_PG_AUTO_DOCKER !== "1") return null;
  const name = "adwrks-agency-admin-test";
  spawnSync("docker", ["rm", "-f", name], { stdio: "ignore" });
  const run = spawnSync(
    "docker",
    [
      "run",
      "-d",
      "--name",
      name,
      "-e",
      "POSTGRES_PASSWORD=postgres",
      "-e",
      "POSTGRES_DB=adwrks_agency_admin_test",
      "-p",
      "5436:5432",
      "postgres:17",
    ],
    { encoding: "utf8" },
  );
  if (run.status !== 0) {
    console.error("AGENCY_ADMIN_PG_SKIP docker", run.stderr?.trim());
    process.exit(2);
  }
  spawnSync("powershell", ["-Command", "Start-Sleep -Seconds 8"], { stdio: "ignore" });
  return "postgresql://postgres:postgres@127.0.0.1:5436/adwrks_agency_admin_test";
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const USERS = {
  adminProd: "11111111-1111-4111-8111-111111111101",
  managerProd: "22222222-2222-4222-8222-222222222202",
  adminPreview: "33333333-3333-4333-8333-333333333303",
  noProfile: "44444444-4444-4444-8444-444444444404",
  disabled: "55555555-5555-4555-8555-555555555505",
};

function jwtClaims(sub) {
  return JSON.stringify({ sub, role: "authenticated" });
}

async function asRole(client, userId, fn) {
  await client.query("begin");
  try {
    await client.query(`set local role authenticated`);
    await client.query(`select set_config('request.jwt.claims', $1, true)`, [jwtClaims(userId)]);
    await fn();
    await client.query("commit");
  } catch (e) {
    await client.query("rollback");
    throw e;
  }
}

async function ensureSupabaseAuthStubs(admin) {
  await admin.query(`create schema if not exists auth`);
  await admin.query(`
    create or replace function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid;
    $$`);
  await admin.query(`
    create or replace function auth.jwt() returns jsonb language sql stable as $$
      select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb;
    $$`);
}

async function freshDb(Client, url) {
  const admin = new Client({ connectionString: url });
  await admin.connect();
  await admin.query("drop schema if exists public cascade");
  await admin.query("create schema public");
  for (const role of ["anon", "authenticated", "service_role"]) {
    await admin.query(`do $$ begin create role ${role} nologin; exception when duplicate_object then null; end $$`);
  }
  await admin.query("alter role service_role bypassrls");
  await admin.query("create schema if not exists auth");
  await admin.query("create table if not exists auth.users (id uuid primary key)");
  await ensureSupabaseAuthStubs(admin);
  for (const id of Object.values(USERS)) {
    await admin.query("insert into auth.users (id) values ($1)", [id]);
  }
  await admin.query("create extension if not exists pgcrypto");
  try {
    await admin.query(readFileSync(sqlPath, "utf8"));
  } catch (e) {
    console.error("AGENCY_ADMIN_SQL_APPLY_FAIL", e.message);
    throw e;
  }
  await admin.query("grant usage on schema public to anon, authenticated, service_role");
  await admin.query(readFileSync(grantSqlPath, "utf8"));

  await admin.query(
    `insert into agency_admin_profiles (user_id, role, display_name, is_active, env_lane) values
    ($1, 'admin', 'QA Admin Prod', true, 'prod'),
    ($2, 'manager', 'QA Manager Prod', true, 'prod'),
    ($3, 'admin', 'QA Admin Preview', true, 'preview'),
    ($4, 'manager', 'QA Disabled', false, 'prod')`,
    [USERS.adminProd, USERS.managerProd, USERS.adminPreview, USERS.disabled],
  );

  await admin.query(
    `insert into agency_leads (lead_id, full_name, phone, source_label, data_lane, status)
     values
     ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaa0001', 'Lead Prod', '0500000001', 'contact-page', 'prod', 'new'),
     ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbb0002', 'Lead Preview', '0500000002', 'contact-page', 'preview', 'new')`,
  );
  await admin.end();
}

const url =
  process.env.TEST_DATABASE_URL?.trim() ||
  (process.env.AGENCY_ADMIN_PG_AUTO_DOCKER === "1" ? maybeStartDocker() : null);

if (!url || /supabase\.co/i.test(url)) {
  console.log("AGENCY_ADMIN_PG_SKIP no_safe_test_database_url");
  process.exit(0);
}

const { default: pg } = await loadPg();

try {
  await freshDb(pg.Client, url);
  const client = new pg.Client({ connectionString: url });
  await client.connect();

  const anonSelect = await client.query(
    "select has_table_privilege('anon', 'public.agency_leads', 'select') as ok",
  );
  assert(!anonSelect.rows[0]?.ok, "anon_must_not_select_leads");

  await asRole(client, USERS.noProfile, async () => {
    const r = await client.query("select count(*)::int as c from agency_leads");
    assert(r.rows[0].c === 0, "no_profile_sees_zero_leads");
  });

  await asRole(client, USERS.disabled, async () => {
    const r = await client.query("select count(*)::int as c from agency_leads");
    assert(r.rows[0].c === 0, "disabled_sees_zero_leads");
  });

  await asRole(client, USERS.managerProd, async () => {
    const r = await client.query("select full_name from agency_leads order by full_name");
    assert(r.rows.length === 1 && r.rows[0].full_name === "Lead Prod", "manager_reads_prod_lane");
    const upd = await client
      .query("update agency_leads set status = 'in_progress' where full_name = 'Lead Prod'")
      .then((res) => res.rowCount)
      .catch(() => 0);
    assert(upd === 0, "manager_cannot_update_status");
  });

  await asRole(client, USERS.adminProd, async () => {
    const r = await client.query("select full_name from agency_leads");
    assert(r.rows.length === 1 && r.rows[0].full_name === "Lead Prod", "admin_prod_lane_only");
    await client.query("update agency_leads set status = 'contacted' where full_name = 'Lead Prod'");
  });

  await asRole(client, USERS.adminPreview, async () => {
    const r = await client.query("select full_name from agency_leads");
    assert(r.rows.length === 1 && r.rows[0].full_name === "Lead Preview", "admin_preview_lane_only");
  });

  await asRole(client, USERS.adminProd, async () => {
    const r = await client.query(
      "select count(*)::int as c from agency_leads where full_name = 'Lead Preview'",
    );
    assert(r.rows[0].c === 0, "prod_profile_cannot_read_preview_rows");
  });

  await asRole(client, USERS.adminPreview, async () => {
    const r = await client.query(
      "select count(*)::int as c from agency_leads where full_name = 'Lead Prod'",
    );
    assert(r.rows[0].c === 0, "preview_profile_cannot_read_prod_rows");
  });

  await asRole(client, USERS.adminProd, async () => {
    const denied = await client
      .query(
        "insert into agency_leads (full_name, phone, source_label, data_lane) values ('X','050','t','preview')",
      )
      .then(() => false)
      .catch(() => true);
    assert(denied, "admin_cannot_insert_other_lane");
  });

  await asRole(client, USERS.adminProd, async () => {
    const denied = await client
      .query(
        "update agency_admin_profiles set role = 'admin' where user_id = $1",
        [USERS.managerProd],
      )
      .then((res) => res.rowCount === 0)
      .catch(() => true);
    assert(denied, "cannot_escalate_other_profile");
  });

  await asRole(client, USERS.adminProd, async () => {
    const denied = await client
      .query(
        "update agency_admin_profiles set env_lane = 'preview' where user_id = $1",
        [USERS.adminProd],
      )
      .then((res) => res.rowCount === 0)
      .catch(() => true);
    assert(denied, "cannot_change_own_env_lane");
    const deniedRole = await client
      .query("update agency_admin_profiles set role = 'manager' where user_id = $1", [
        USERS.adminProd,
      ])
      .then((res) => res.rowCount === 0)
      .catch(() => true);
    assert(deniedRole, "cannot_change_own_role");
  });

  await client.query("set role service_role");
  const rpc = await client.query(
    `select public.agency_admin_login_check('test-bucket', 3) -> 'allowed' as allowed`,
  );
  assert(rpc.rows[0]?.allowed === true, "service_role_login_check");

  const svcPriv = await client.query(`
    select
      has_table_privilege('service_role', 'public.agency_leads', 'insert') as ins,
      has_table_privilege('service_role', 'public.agency_leads', 'delete') as del
  `);
  assert(svcPriv.rows[0]?.ins === true, "service_role_can_insert_leads_with_hotfix");
  assert(svcPriv.rows[0]?.del !== true, "service_role_no_delete_grant");

  const ins = await client.query(
    `insert into agency_leads (full_name, phone, source_label, form_id, data_lane, status, locale)
     values ('Svc Upsert', '0503333444', 'contact-page', 'contact-page', 'prod', 'new', 'he')
     returning lead_id`,
  );
  assert(ins.rowCount === 1, "service_role_lead_insert_ok");

  await client.end();
  console.log("AGENCY_ADMIN_PG_INTEGRATION_OK");
} catch (err) {
  console.error("AGENCY_ADMIN_PG_INTEGRATION_FAIL", err);
  process.exit(1);
}