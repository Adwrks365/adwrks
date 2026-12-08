/**
 * PostgreSQL integration tests for visibility-budget.sql (local / isolated only).
 *
 * Usage:
 *   set VISIBILITY_PG_TEST_URL=postgresql://postgres:postgres@127.0.0.1:5434/adwrks_visibility_test
 *   node scripts/visibility-budget-pg.integration.mjs
 *
 * Optional: set VISIBILITY_PG_AUTO_DOCKER=1 to start postgres:17 on port 5434 (requires Docker).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const sqlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase", "visibility-budget.sql");

async function loadPg() {
  try {
    return await import("pg");
  } catch {
    console.error("PG_INTEGRATION_SKIP: install devDependency `pg` and set VISIBILITY_PG_TEST_URL");
    process.exit(2);
  }
}

function maybeStartDocker() {
  if (process.env.VISIBILITY_PG_AUTO_DOCKER !== "1") return null;
  const name = "adwrks-visibility-budget-test";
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
      "POSTGRES_DB=adwrks_visibility_test",
      "-p",
      "5434:5432",
      "postgres:17",
    ],
    { encoding: "utf8" },
  );
  if (run.status !== 0) {
    console.error("PG_INTEGRATION_SKIP: docker unavailable", run.stderr);
    process.exit(2);
  }
  return "postgresql://postgres:postgres@127.0.0.1:5434/adwrks_visibility_test";
}

async function rpc(client, fn, body) {
  const vals = Object.values(body);
  const placeholders = vals.map((_, i) => `$${i + 1}`).join(", ");
  const q = `select public.${fn}(${placeholders}) as result`;
  const res = await client.query(q, vals);
  return res.rows[0]?.result;
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function main() {
  const url = process.env.VISIBILITY_PG_TEST_URL?.trim() || maybeStartDocker();
  if (!url) {
    console.error("PG_INTEGRATION_SKIP: set VISIBILITY_PG_TEST_URL or VISIBILITY_PG_AUTO_DOCKER=1");
    process.exit(2);
  }

  const { Client } = await loadPg();
  const client = new Client({ connectionString: url });
  await client.connect();
  const sql = readFileSync(sqlPath, "utf8");
  await client.query(sql);

  const day = "2026-01-01";
  const prodCap = 1_000_000;
  const qaCap = 1_000_000;
  const pendingCap = 2_000_000;
  const runA = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const runB = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

  const visitor = await rpc(client, "visibility_consume_visitor_check", {
    p_day: day,
    p_user_key: "visitor_key_integration_1",
    p_user_limit: 2,
    p_full_limit: 20,
    p_lane: "prod",
  });
  assert(visitor.ok === true, "visitor consume");

  const parallel = await Promise.all([
    client.query("begin"),
    client.query("begin"),
  ]);
  void parallel;

  const reserve1 = await rpc(client, "visibility_reserve_full_check", {
    p_day: day,
    p_run_id: runA,
    p_reserve_micros: 21000,
    p_lane: "prod",
    p_prod_cap: prodCap,
    p_qa_cap: qaCap,
    p_pending_cap: pendingCap,
  });
  assert(reserve1.ok === true, "reserve full check A");

  const reserveDup = await rpc(client, "visibility_reserve_full_check", {
    p_day: day,
    p_run_id: runA,
    p_reserve_micros: 21000,
    p_lane: "prod",
    p_prod_cap: prodCap,
    p_qa_cap: qaCap,
    p_pending_cap: pendingCap,
  });
  assert(reserveDup.ok === true, "idempotent reserve same run");

  const capBlock = await rpc(client, "visibility_reserve_full_check", {
    p_day: day,
    p_run_id: runB,
    p_reserve_micros: prodCap,
    p_lane: "prod",
    p_prod_cap: prodCap,
    p_qa_cap: qaCap,
    p_pending_cap: pendingCap,
  });
  assert(capBlock.ok === false && capBlock.reason === "budget_cap", "budget cap blocks oversized reserve");

  const slot = await rpc(client, "visibility_acquire_api_slot", {
    p_cache_key: "cache_key_integration_abcdef01",
    p_run_id: runA,
    p_ttl_seconds: 120,
    p_cache_ttl_hours: 6,
  });
  assert(slot.ok === true, "api slot acquired");

  const inflight = await rpc(client, "visibility_acquire_api_slot", {
    p_cache_key: "cache_key_integration_abcdef01",
    p_run_id: runA,
    p_ttl_seconds: 120,
    p_cache_ttl_hours: 6,
  });
  assert(inflight.ok === false && inflight.reason === "in_flight", "inflight dedupe");

  await rpc(client, "visibility_release_inflight", { p_cache_key: "cache_key_integration_abcdef01" });

  await rpc(client, "visibility_record_api_charge", {
    p_day: day,
    p_lane: "prod",
    p_run_id: runA,
    p_task_id: "dfs-task-id-001",
    p_provider: "dataforseo",
    p_micros: 7000,
    p_cache_key: "cache_key_integration_abcdef01",
    p_uncertain: false,
  });
  const dupCharge = await rpc(client, "visibility_record_api_charge", {
    p_day: day,
    p_lane: "prod",
    p_run_id: runA,
    p_task_id: "dfs-task-id-001",
    p_provider: "dataforseo",
    p_micros: 7000,
    p_cache_key: "cache_key_integration_abcdef01",
    p_uncertain: false,
  });
  assert(dupCharge.status === "duplicate", "task id dedupe");

  const settled = await rpc(client, "visibility_settle_full_check", {
    p_day: day,
    p_run_id: runA,
    p_actual_micros: 7000,
    p_lane: "prod",
  });
  assert(settled.status === "settled", "settle full check");
  const settledAgain = await rpc(client, "visibility_settle_full_check", {
    p_day: day,
    p_run_id: runA,
    p_actual_micros: 7000,
    p_lane: "prod",
  });
  assert(settledAgain.status === "duplicate", "no double settlement");

  const anon = await client.query("select has_function_privilege('anon', 'public.visibility_reserve_micros(date,bigint,text,text,bigint,bigint)', 'execute') as allowed");
  assert(anon.rows[0]?.allowed === false, "anon cannot execute reserve_micros");

  await client.end();
  console.log("VISIBILITY_PG_INTEGRATION_OK");
}

main().catch((err) => {
  console.error("VISIBILITY_PG_INTEGRATION_FAIL", err);
  process.exit(1);
});