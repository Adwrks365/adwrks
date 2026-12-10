/**
 * Isolated Postgres: reproduces 42501 without grant, validates hotfix + security invariants.
 * Run: AGENCY_ADMIN_PG_AUTO_DOCKER=1 node scripts/agency-admin-service-role-grant-pg.integration.mjs
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const dir = path.dirname(fileURLToPath(import.meta.url));
const baseSql = path.join(dir, "..", "supabase", "agency-admin-phase-b1.sql");
const grantSql = path.join(dir, "..", "supabase", "agency-admin-phase-b1-service-role-leads-grant.sql");
const rollbackSql = path.join(dir, "..", "supabase", "agency-admin-phase-b1-service-role-leads-grant-rollback.sql");

async function loadPg() {
  try {
    return await import("pg");
  } catch {
    console.error("SERVICE_ROLE_GRANT_PG_SKIP install pg devDependency");
    process.exit(2);
  }
}

function maybeStartDocker() {
  if (process.env.AGENCY_ADMIN_PG_AUTO_DOCKER !== "1") return null;
  const name = "adwrks-agency-svc-grant-test";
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
      "POSTGRES_DB=adwrks_svc_grant_test",
      "-p",
      "5437:5432",
      "postgres:17",
    ],
    { encoding: "utf8" },
  );
  if (run.status !== 0) process.exit(2);
  spawnSync("powershell", ["-Command", "Start-Sleep -Seconds 8"], { stdio: "ignore" });
  return "postgresql://postgres:postgres@127.0.0.1:5437/adwrks_svc_grant_test";
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function idempotencyKey(phone, formId, pagePath, lane = "prod") {
  const day = new Date().toISOString().slice(0, 10);
  const raw = [lane, day, phone, pagePath, formId, "", ""].join("|");
  return createHash("sha256").update(raw).digest("hex").slice(0, 40);
}

async function ensureStubs(admin) {
  await admin.query(`create schema if not exists auth`);
  await admin.query(`create table if not exists auth.users (id uuid primary key)`);
  await admin.query(`
    create or replace function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid;
    $$`);
  for (const role of ["anon", "authenticated", "service_role"]) {
    await admin.query(`do $$ begin create role ${role} nologin; exception when duplicate_object then null; end $$`);
  }
  await admin.query("alter role service_role bypassrls");
  await admin.query("create extension if not exists pgcrypto");
}

const url =
  process.env.TEST_DATABASE_URL?.trim() ||
  (process.env.AGENCY_ADMIN_PG_AUTO_DOCKER === "1" ? maybeStartDocker() : null);

if (!url || /supabase\.co/i.test(url)) {
  console.log("SERVICE_ROLE_GRANT_PG_SKIP no_safe_test_database_url");
  process.exit(0);
}

const { default: pg } = await loadPg();
const admin = new pg.Client({ connectionString: url });

try {
  await admin.connect();
  await admin.query("drop schema if exists public cascade");
  await admin.query("create schema public");
  await ensureStubs(admin);
  await admin.query(readFileSync(baseSql, "utf8"));
  await admin.query("grant usage on schema public to anon, authenticated, service_role");

  const privBefore = await admin.query(
    `select has_table_privilege('service_role', 'public.agency_leads', 'insert') as ins`,
  );
  assert(!privBefore.rows[0].ins, "before_grant_service_role_cannot_insert");

  await admin.query("set role service_role");
  const deniedInsert = await admin
    .query(
      `insert into agency_leads (full_name, phone, source_label, data_lane, status)
       values ('Svc Test', '0500000199', 'contact-page', 'prod', 'new')`,
    )
    .then(() => false)
    .catch((e) => e.code === "42501");
  await admin.query("reset role");
  assert(deniedInsert, "service_role_insert_blocked_42501");

  await admin.query(readFileSync(grantSql, "utf8"));

  const privAfter = await admin.query(`
    select
      has_table_privilege('service_role', 'public.agency_leads', 'select') as sel,
      has_table_privilege('service_role', 'public.agency_leads', 'insert') as ins,
      has_table_privilege('service_role', 'public.agency_leads', 'update') as upd,
      has_table_privilege('service_role', 'public.agency_leads', 'delete') as del,
      has_table_privilege('anon', 'public.agency_leads', 'select') as anon_sel
  `);
  const p = privAfter.rows[0];
  assert(p.sel && p.ins && p.upd, "after_grant_svc_select_insert_update");
  assert(!p.del, "service_role_must_not_have_delete");
  assert(!p.anon_sel, "anon_must_not_select_leads");

  const phone = "0500000199";
  const idem = idempotencyKey(phone, "contact-page", "/contact/");
  await admin.query("set role service_role");
  await admin.query(
    `insert into agency_leads (
      full_name, phone, source_label, form_id, marketing_source, page_path,
      data_lane, status, idempotency_key, locale
    ) values ($1, $2, 'contact-page', 'contact-page', 'organic', '/contact/', 'prod', 'new', $3, 'he')
    on conflict (idempotency_key) do update set updated_at = now()`,
    ["[QA] grant test", phone, idem],
  );
  const dup = await admin.query(
    `insert into agency_leads (full_name, phone, source_label, data_lane, status, idempotency_key, locale)
     values ('Dup', $1, 'contact-page', 'prod', 'new', $2, 'he')
     on conflict (idempotency_key) do nothing
     returning lead_id`,
    [phone, idem],
  );
  assert(dup.rowCount === 0, "idempotency_ignore_duplicate");
  const deleteDenied = await admin
    .query("delete from agency_leads where phone = $1", [phone])
    .then(() => false)
    .catch((e) => e.code === "42501");
  await admin.query("reset role");
  assert(deleteDenied, "service_role_delete_denied");

  await admin.query(readFileSync(rollbackSql, "utf8"));
  const privRollback = await admin.query(
    `select has_table_privilege('service_role', 'public.agency_leads', 'insert') as ins`,
  );
  assert(!privRollback.rows[0].ins, "rollback_revokes_grant");

  await admin.end();
  console.log("AGENCY_ADMIN_SERVICE_ROLE_GRANT_PG_OK");
} catch (err) {
  console.error("AGENCY_ADMIN_SERVICE_ROLE_GRANT_PG_FAIL", err);
  process.exit(1);
}