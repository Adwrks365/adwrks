/**
 * PostgreSQL integration for public-wave2-scan-quota.sql (isolated DB only).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const sqlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase", "public-wave2-scan-quota.sql");

async function loadPg() {
  try {
    return await import("pg");
  } catch {
    console.error("PUBLIC_SCAN_PG_SKIP: install devDependency pg");
    process.exit(2);
  }
}

function maybeStartDocker() {
  if (process.env.PUBLIC_SCAN_PG_AUTO_DOCKER !== "1") return null;
  const name = "adwrks-public-scan-quota-test";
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
      "POSTGRES_DB=adwrks_scan_test",
      "-p",
      "5435:5432",
      "postgres:17",
    ],
    { encoding: "utf8" },
  );
  if (run.status !== 0) {
    console.error("PUBLIC_SCAN_PG_SKIP: docker unavailable");
    process.exit(2);
  }
  spawnSync("powershell", ["-Command", "Start-Sleep -Seconds 8"], { stdio: "ignore" });
  return "postgresql://postgres:postgres@127.0.0.1:5435/adwrks_scan_test";
}

async function rpc(client, fn, body) {
  const vals = Object.values(body);
  const placeholders = vals.map((_, i) => `$${i + 1}`).join(", ");
  const res = await client.query(`select public.${fn}(${placeholders}) as result`, vals);
  return res.rows[0]?.result;
}

async function ensureSupabaseRoles(admin) {
  for (const role of ["anon", "authenticated", "service_role"]) {
    try {
      await admin.query(`create role ${role}`);
    } catch (e) {
      if (e?.code !== "42710") throw e;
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
  const url = process.env.PUBLIC_SCAN_PG_TEST_URL?.trim() || maybeStartDocker();
  if (!url) {
    console.error("PUBLIC_SCAN_PG_SKIP: set PUBLIC_SCAN_PG_TEST_URL");
    process.exit(2);
  }

  const { Client, Pool } = await loadPg();
  await freshDb(Client, url);

  const day = "2026-02-01";
  const visitor = "test_visitor_key_abcdef12";
  const tool = "tracking_tags";
  const cacheKey = "a".repeat(40);

  const client = new Client({ connectionString: url });
  await client.connect();

  const lane = "preview";

  const begin1 = await rpc(client, "public_scan_begin_scan", {
    p_lane: lane,
    p_day: day,
    p_visitor_key: visitor,
    p_tool_id: tool,
    p_cache_key: cacheKey,
    p_scan_id: "11111111-1111-4111-8111-111111111111",
    p_visitor_limit: 5,
    p_tool_limit: 50,
    p_combined_limit: 100,
    p_cache_ttl_seconds: 3600,
    p_inflight_ttl_seconds: 90,
  });
  if (!begin1?.ok || begin1.from_cache) throw new Error("begin1 failed");

  const beginCache = await rpc(client, "public_scan_begin_scan", {
    p_lane: lane,
    p_day: day,
    p_visitor_key: visitor,
    p_tool_id: tool,
    p_cache_key: cacheKey,
    p_scan_id: "22222222-2222-4222-8222-222222222222",
    p_visitor_limit: 5,
    p_tool_limit: 50,
    p_combined_limit: 100,
    p_cache_ttl_seconds: 3600,
    p_inflight_ttl_seconds: 90,
  });
  if (beginCache?.reason !== "in_flight") throw new Error(`expected in_flight got ${JSON.stringify(beginCache)}`);

  await rpc(client, "public_scan_finish_scan", {
    p_lane: lane,
    p_cache_key: cacheKey,
    p_scan_id: "11111111-1111-4111-8111-111111111111",
    p_payload: { ok: true, sample: true },
    p_outcome: "ok",
    p_cache_ttl_seconds: 3600,
    p_error_ttl_seconds: 0,
  });

  const hit = await rpc(client, "public_scan_begin_scan", {
    p_lane: lane,
    p_day: day,
    p_visitor_key: visitor,
    p_tool_id: tool,
    p_cache_key: cacheKey,
    p_scan_id: "33333333-3333-4333-8333-333333333333",
    p_visitor_limit: 5,
    p_tool_limit: 50,
    p_combined_limit: 100,
    p_cache_ttl_seconds: 3600,
    p_inflight_ttl_seconds: 90,
  });
  if (!hit?.ok || !hit.from_cache) throw new Error("cache hit expected");

  const pool = new Pool({ connectionString: url, max: 8 });
  const workers = Array.from({ length: 8 }, (_, i) =>
    pool.connect().then(async (c) => {
      const kid = `bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb${i}`;
      const r = await c.query(
        "select public.public_scan_begin_scan($1,$2,$3,$4,$5,$6::uuid,$7,$8,$9,$10,$11) as result",
        [lane, day, visitor, tool, `key_parallel_${i}_` + "x".repeat(24), kid, 5, 50, 100, 3600, 90],
      );
      await c.release();
      return r.rows[0]?.result;
    }),
  );
  await Promise.all(workers);
  await pool.end();
  await client.end();

  console.log("PUBLIC_SCAN_PG_INTEGRATION_OK");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});