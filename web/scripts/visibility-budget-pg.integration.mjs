/**
 * PostgreSQL integration tests for visibility-budget.sql (isolated DB only).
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
    console.error("PG_INTEGRATION_SKIP: install devDependency `pg`");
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
    console.error("PG_INTEGRATION_SKIP: docker unavailable", run.stderr?.trim());
    process.exit(2);
  }
  spawnSync("powershell", ["-Command", "Start-Sleep -Seconds 8"], { stdio: "ignore" });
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

/** Supabase roles referenced in visibility-budget.sql GRANT/REVOKE (vanilla Postgres CI has none). */
async function ensureSupabaseRoles(admin) {
  for (const role of ["anon", "authenticated", "service_role"]) {
    try {
      await admin.query(`create role ${role}`);
    } catch (error) {
      if (error?.code !== "42710") throw error;
    }
  }
}

async function freshDb(Client, url) {
  const admin = new Client({ connectionString: url });
  await admin.connect();
  await admin.query("drop schema if exists public cascade");
  await admin.query("create schema public");
  await ensureSupabaseRoles(admin);
  await admin.query(readFileSync(sqlPath, "utf8"));
  await admin.end();
}

async function main() {
  const url = process.env.VISIBILITY_PG_TEST_URL?.trim() || maybeStartDocker();
  if (!url) {
    console.error("PG_INTEGRATION_SKIP: set VISIBILITY_PG_TEST_URL or VISIBILITY_PG_AUTO_DOCKER=1");
    process.exit(2);
  }

  const { Client, Pool } = await loadPg();
  await freshDb(Client, url);

  const client = new Client({ connectionString: url });
  await client.connect();

  const day = "2026-01-01";
  const day2 = "2026-01-02";
  const prodCap = 1_000_000;
  const qaCap = 500_000;
  const toolCap = 1_000_000;
  const pendingCap = 2_000_000;
  const runA = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const runB = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  const runQa = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
  const runPro = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

  assert((await rpc(client, "visibility_consume_visitor_check", {
    p_day: day, p_user_key: "visitor_key_integration_1", p_user_limit: 2, p_full_limit: 20, p_lane: "prod",
  })).ok === true, "visitor consume");

  assert((await rpc(client, "visibility_reserve_full_check", {
    p_day: day, p_run_id: runA, p_reserve_micros: 21000, p_lane: "prod",
    p_prod_cap: prodCap, p_qa_cap: qaCap, p_pending_cap: pendingCap, p_tool_id: "visibility_free", p_tool_cap: toolCap,
  })).ok === true, "reserve full check prod");

  assert((await rpc(client, "visibility_reserve_full_check", {
    p_day: day, p_run_id: runA, p_reserve_micros: 21000, p_lane: "prod",
    p_prod_cap: prodCap, p_qa_cap: qaCap, p_pending_cap: pendingCap, p_tool_id: "visibility_free", p_tool_cap: toolCap,
  })).ok === true, "idempotent reserve same run");

  const toolBlock = await rpc(client, "visibility_reserve_full_check", {
    p_day: day, p_run_id: runB, p_reserve_micros: toolCap + 1, p_lane: "prod",
    p_prod_cap: prodCap, p_qa_cap: qaCap, p_pending_cap: pendingCap, p_tool_id: "visibility_free", p_tool_cap: toolCap,
  });
  assert(toolBlock.ok === false, "tool cap blocks oversized reserve");

  const qaReserve = await rpc(client, "visibility_reserve_full_check", {
    p_day: day, p_run_id: runQa, p_reserve_micros: 10000, p_lane: "qa",
    p_prod_cap: prodCap, p_qa_cap: qaCap, p_pending_cap: pendingCap, p_tool_id: "visibility_free", p_tool_cap: toolCap,
  });
  assert(qaReserve.ok === true, "qa lane separate budget");

  const proReserve = await rpc(client, "visibility_reserve_full_check", {
    p_day: day, p_run_id: runPro, p_reserve_micros: 10000, p_lane: "professional",
    p_prod_cap: prodCap, p_qa_cap: qaCap, p_pending_cap: pendingCap, p_tool_id: "visibility_pro", p_tool_cap: toolCap,
  });
  assert(proReserve.ok === true, "professional lane");

  const slot = await rpc(client, "visibility_acquire_api_slot", {
    p_cache_key: "cache_key_integration_abcdef01", p_run_id: runA, p_ttl_seconds: 120, p_cache_ttl_hours: 6,
  });
  assert(slot.ok === true && slot.from_cache === false, "api slot acquired");

  const inflight = await rpc(client, "visibility_acquire_api_slot", {
    p_cache_key: "cache_key_integration_abcdef01", p_run_id: runA, p_ttl_seconds: 120, p_cache_ttl_hours: 6,
  });
  assert(inflight.ok === false && inflight.reason === "in_flight", "inflight dedupe");

  await rpc(client, "visibility_release_inflight", { p_cache_key: "cache_key_integration_abcdef01" });

  await rpc(client, "visibility_store_cache", { p_cache_key: "cache_key_integration_cached", p_payload: { ok: true } });
  const cachedReserve = await rpc(client, "visibility_reserve_micros", {
    p_day: day, p_micros: 5000, p_cache_key: "cache_key_integration_cached", p_lane: "prod", p_prod_cap: prodCap, p_qa_cap: qaCap,
  });
  assert(cachedReserve.ok === true && cachedReserve.charged === false, "cache hit skips charge");

  const dupCharge = await rpc(client, "visibility_record_api_charge", {
    p_day: day, p_lane: "prod", p_run_id: runA, p_task_id: "dfs-task-id-001", p_provider: "dataforseo",
    p_micros: 7000, p_cache_key: "cache_key_integration_abcdef01", p_uncertain: false,
  });
  assert(dupCharge.status === "recorded", "charge recorded");
  assert((await rpc(client, "visibility_record_api_charge", {
    p_day: day, p_lane: "prod", p_run_id: runA, p_task_id: "dfs-task-id-001", p_provider: "dataforseo",
    p_micros: 7000, p_cache_key: "cache_key_integration_abcdef01", p_uncertain: false,
  })).status === "duplicate", "task id dedupe");

  await rpc(client, "visibility_mark_uncertain_charge", {
    p_day: day, p_lane: "prod", p_micros: 3000, p_cache_key: "uncertain_key_01", p_note: "integration_timeout_test",
  });

  assert((await rpc(client, "visibility_settle_full_check", {
    p_day: day, p_run_id: runA, p_actual_micros: 7000, p_lane: "prod",
  })).status === "settled", "settle full check");
  assert((await rpc(client, "visibility_settle_full_check", {
    p_day: day, p_run_id: runA, p_actual_micros: 7000, p_lane: "prod",
  })).status === "duplicate", "no double settlement");

  const openAiCap = 50_000;
  assert((await rpc(client, "visibility_reserve_provider_micros", {
    p_day: day, p_provider: "openai", p_micros: 6000, p_cap: openAiCap,
  })).ok === true, "openai reserve before call");
  assert((await rpc(client, "visibility_settle_provider_micros", {
    p_day: day, p_provider: "openai", p_reserved_micros: 6000, p_actual_micros: 4000, p_cap: openAiCap,
  })).ok === true, "openai settle surplus");

  const providerChunk = 7000;
  const providerDayCap = 15000;
  assert((await rpc(client, "visibility_reserve_provider_micros", {
    p_day: day2, p_provider: "dataforseo", p_micros: providerChunk, p_cap: providerDayCap,
  })).ok === true, "provider sequential reserve 1");
  assert((await rpc(client, "visibility_reserve_provider_micros", {
    p_day: day2, p_provider: "dataforseo", p_micros: providerChunk, p_cap: providerDayCap,
  })).ok === true, "provider sequential reserve 2");
  assert((await rpc(client, "visibility_reserve_provider_micros", {
    p_day: day2, p_provider: "dataforseo", p_micros: providerChunk, p_cap: providerDayCap,
  })).ok === false, "provider cap blocks third reserve");

  const pool = new Pool({ connectionString: url, max: 2 });
  const parallelIdentical = await Promise.all(
    Array.from({ length: 2 }, async () => {
      const c = await pool.connect();
      try {
        return await rpc(c, "visibility_consume_visitor_check", {
          p_day: day2,
          p_user_key: "visitor_parallel_same_key_12",
          p_user_limit: 1,
          p_full_limit: 50,
          p_lane: "prod",
        });
      } finally {
        c.release();
      }
    }),
  );
  const visitorWins = parallelIdentical.filter((r) => r.ok).length;
  assert(visitorWins === 1, `parallel visitor cap allows one winner (got ${visitorWins})`);

  const runParallel = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
  const parallelFullSame = await Promise.all(
    Array.from({ length: 2 }, async () => {
      const c = await pool.connect();
      try {
        return await rpc(c, "visibility_reserve_full_check", {
          p_day: day2,
          p_run_id: runParallel,
          p_reserve_micros: 5000,
          p_lane: "prod",
          p_prod_cap: prodCap,
          p_qa_cap: qaCap,
          p_pending_cap: pendingCap,
          p_tool_id: "visibility_free",
          p_tool_cap: toolCap,
        });
      } finally {
        c.release();
      }
    }),
  );
  assert(
    parallelFullSame.every((r) => r.ok === true),
    "parallel identical full-check reserve is idempotent",
  );

  const anon = await client.query(
    "select has_function_privilege('anon', 'public.visibility_reserve_micros(date,bigint,text,text,bigint,bigint)', 'execute') as allowed",
  );
  assert(anon.rows[0]?.allowed === false, "anon cannot execute reserve_micros");

  await client.end();
  await pool.end();
  console.log("VISIBILITY_PG_INTEGRATION_OK");
}

main().catch((err) => {
  console.error("VISIBILITY_PG_INTEGRATION_FAIL", err);
  process.exit(1);
});