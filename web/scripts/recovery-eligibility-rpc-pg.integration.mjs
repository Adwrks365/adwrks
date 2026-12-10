/**
 * Isolated Postgres — security + correctness of agency_admin_recovery_eligible_by_email.
 * Never runs against Supabase production (localhost :5436 adwrks-agency-admin-test).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const dir = path.dirname(fileURLToPath(import.meta.url));
const phase1 = path.join(dir, "..", "supabase", "agency-admin-phase-b1.sql");
const rpcSql = path.join(dir, "..", "supabase", "agency-admin-recovery-eligibility-rpc.sql");

const USERS = {
  adminPreview: "33333333-3333-4333-8333-333333333303",
  adminProd: "11111111-1111-4111-8111-111111111101",
  disabled: "55555555-5555-4555-8555-555555555505",
  badRole: "66666666-6666-4666-8666-666666666606",
};

const EMAIL_PREVIEW = "preview-admin@adwrks.test";
const EMAIL_PROD = "prod-admin@adwrks.test";
const EMAIL_DISABLED = "disabled@adwrks.test";
const EMAIL_BAD_ROLE = "bad-role@adwrks.test";
const EMAIL_NONE = "nobody@adwrks.test";

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function loadPg() {
  try {
    return await import("pg");
  } catch {
    console.error("RECOVERY_RPC_PG_SKIP install pg");
    process.exit(2);
  }
}

async function main() {
  const running = spawnSync(
    "docker",
    ["inspect", "-f", "{{.State.Running}}", "adwrks-agency-admin-test"],
    { encoding: "utf8" },
  );
  if (running.stdout?.trim() !== "true") {
    console.error("RECOVERY_RPC_PG_BLOCKED start adwrks-agency-admin-test on :5436");
    process.exit(3);
  }

  const url = "postgresql://postgres:postgres@127.0.0.1:5436/adwrks_agency_admin_test";
  const pg = await loadPg();
  const Client = pg.default?.Client ?? pg.Client;
  const admin = new Client({ connectionString: url });
  await admin.connect();

  await admin.query("drop schema if exists public cascade");
  await admin.query("drop schema if exists auth cascade");
  await admin.query("create schema public");
  for (const role of ["anon", "authenticated", "service_role"]) {
    await admin.query(`do $$ begin create role ${role} nologin; exception when duplicate_object then null; end $$`);
  }
  await admin.query("create schema auth");
  await admin.query(`create table auth.users (id uuid primary key, email text unique)`);
  await admin.query(`
    create or replace function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid;
    $$`);
  await admin.query(readFileSync(phase1, "utf8"));
  await admin.query(readFileSync(rpcSql, "utf8"));
  await admin.query("grant usage on schema public to anon, authenticated, service_role");

  await admin.query(
    `insert into auth.users (id, email) values
    ($1, $4), ($2, $5), ($3, $6), ($7, $8)`,
    [
      USERS.adminPreview,
      USERS.adminProd,
      USERS.disabled,
      EMAIL_PREVIEW,
      EMAIL_PROD,
      EMAIL_DISABLED,
      USERS.badRole,
      EMAIL_BAD_ROLE,
    ],
  );
  await admin.query(
    `insert into public.agency_admin_profiles (user_id, role, display_name, is_active, env_lane) values
    ($1, 'admin', 'Preview', true, 'preview'),
    ($2, 'admin', 'Prod', true, 'prod'),
    ($3, 'manager', 'Off', false, 'preview')`,
    [USERS.adminPreview, USERS.adminProd, USERS.disabled],
  );
  await admin.query(
    `alter table public.agency_admin_profiles drop constraint if exists agency_admin_profiles_role_check`,
  );
  await admin.query(
    `insert into public.agency_admin_profiles (user_id, role, display_name, is_active, env_lane) values
    ($1, 'viewer', 'Bad role', true, 'preview')`,
    [USERS.badRole],
  );
  await admin.query(
    `alter table public.agency_admin_profiles add constraint agency_admin_profiles_role_check
     check (role in ('admin', 'manager')) not valid`,
  );

  async function rpcAs(role, email, lane) {
    const c = new Client({ connectionString: url });
    await c.connect();
    await c.query(`set role ${role}`);
    try {
      const r = await c.query(
        `select public.agency_admin_recovery_eligible_by_email($1, $2) as ok`,
        [email, lane],
      );
      return { ok: r.rows[0].ok, denied: false };
    } catch (e) {
      return { ok: null, denied: true, code: e.code };
    } finally {
      await c.end();
    }
  }

  const svcPreview = await rpcAs("service_role", EMAIL_PREVIEW, "preview");
  assert(svcPreview.ok === true && !svcPreview.denied, "preview admin + preview lane");

  const svcProdOnPreview = await rpcAs("service_role", EMAIL_PROD, "preview");
  assert(svcProdOnPreview.ok === false, "prod lane profile on preview deployment");

  const svcPreviewOnProd = await rpcAs("service_role", EMAIL_PREVIEW, "prod");
  assert(svcPreviewOnProd.ok === false, "preview profile on prod deployment");

  const svcDisabled = await rpcAs("service_role", EMAIL_DISABLED, "preview");
  assert(svcDisabled.ok === false, "inactive profile");

  const svcMissing = await rpcAs("service_role", EMAIL_NONE, "preview");
  assert(svcMissing.ok === false, "unknown email");

  const svcBadRole = await rpcAs("service_role", EMAIL_BAD_ROLE, "preview");
  assert(svcBadRole.ok === false, "non-admin/manager role");

  const svcQaDeploy = await rpcAs("service_role", EMAIL_PREVIEW, "qa");
  assert(svcQaDeploy.ok === true, "qa deployment maps to preview lane");

  const svcUnknownDeploy = await rpcAs("service_role", EMAIL_PREVIEW, "staging");
  assert(svcUnknownDeploy.ok === false, "unknown deployment lane");

  const anonTry = await rpcAs("anon", EMAIL_PREVIEW, "preview");
  assert(anonTry.denied, "anon must not execute RPC");

  const authTry = await rpcAs("authenticated", EMAIL_PREVIEW, "preview");
  assert(authTry.denied, "authenticated must not execute RPC");

  const grants = await admin.query(
    `select grantee, privilege_type from information_schema.routine_privileges
     where routine_schema = 'public' and routine_name = 'agency_admin_recovery_eligible_by_email'
     order by grantee`,
  );
  const grantees = grants.rows.map((r) => r.grantee);
  assert(grantees.includes("service_role"), "service_role has execute");
  assert(!grantees.includes("anon"), "anon not granted");
  assert(!grantees.includes("authenticated"), "authenticated not granted");

  const def = await admin.query(
    `select p.prosecdef, p.proconfig from pg_proc p
     join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'agency_admin_recovery_eligible_by_email'`,
  );
  assert(def.rows[0]?.prosecdef === true, "security definer");
  const cfg = (def.rows[0]?.proconfig ?? []).join(",");
  assert(cfg.includes("search_path"), "search_path set");
  assert(cfg.includes("search_path=") && !cfg.includes("search_path=public"), "search_path empty");

  await admin.end();
  console.log("RECOVERY_ELIGIBILITY_RPC_PG_INTEGRATION_OK");
}

main().catch((e) => {
  console.error("RECOVERY_ELIGIBILITY_RPC_PG_INTEGRATION_FAIL", e);
  process.exit(1);
});