/**
 * Isolated Postgres — agency_admin_login_* RPC (never Supabase prod).
 * Uses existing adwrks-agency-admin-test on :5436 when running.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const sqlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase", "agency-admin-phase-b1.sql");
const MAX = 8;
const LOCK_SEC = 900;

async function loadPg() {
  try {
    return await import("pg");
  } catch {
    console.error("LOGIN_RATE_PG_SKIP missing pg package");
    process.exit(2);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const url =
  process.env.AGENCY_ADMIN_PG_URL?.trim() ||
  "postgresql://postgres:postgres@127.0.0.1:5436/adwrks_agency_admin_test";

async function ensureSchema(Client) {
  const admin = new Client({ connectionString: url });
  await admin.connect();
  const exists = await admin.query(
    `select 1 from pg_proc where proname = 'agency_admin_login_check' limit 1`,
  );
  if (exists.rowCount === 0) {
    const sql = readFileSync(sqlPath, "utf8");
    await admin.query(sql);
  }
  await admin.query(`delete from public.agency_login_attempts`);
  await admin.end();
}

async function rpcCheck(client, key) {
  const r = await client.query(`select public.agency_admin_login_check($1, $2) as j`, [key, MAX]);
  return r.rows[0].j;
}

async function rpcBump(client, key) {
  await client.query(`select public.agency_admin_login_bump($1, $2, $3)`, [key, MAX, LOCK_SEC]);
}

async function rpcClear(client, key) {
  await client.query(`select public.agency_admin_login_clear($1)`, [key]);
}

async function main() {
  const okDocker = spawnSync("docker", ["inspect", "-f", "{{.State.Running}}", "adwrks-agency-admin-test"], {
    encoding: "utf8",
  });
  if (okDocker.stdout?.trim() !== "true") {
    console.error("LOGIN_RATE_PG_BLOCKED start adwrks-agency-admin-test (port 5436) first");
    process.exit(3);
  }

  const { default: pg } = await loadPg();
  const Client = pg.Client;
  await ensureSchema(Client);

  const client = new Client({ connectionString: url });
  await client.connect();
  const key = `qa:${Date.now()}`;

  let allowed = await rpcCheck(client, key);
  assert(allowed.allowed === true, "fresh bucket should allow");

  for (let i = 0; i < MAX - 1; i++) await rpcBump(client, key);
  allowed = await rpcCheck(client, key);
  assert(allowed.allowed === true, "under max still allowed");

  await rpcBump(client, key);
  allowed = await rpcCheck(client, key);
  assert(allowed.allowed === false, "at max should lock");
  assert(typeof allowed.retry_after_seconds === "number", "retry_after present");

  await rpcClear(client, key);
  allowed = await rpcCheck(client, key);
  assert(allowed.allowed === true, "clear resets bucket");

  await client.end();
  console.log("LOGIN_RATE_LIMIT_PG_INTEGRATION_OK", { max: MAX, lockSec: LOCK_SEC });
}

main().catch((e) => {
  console.error("LOGIN_RATE_LIMIT_PG_INTEGRATION_FAIL", e);
  process.exit(1);
});