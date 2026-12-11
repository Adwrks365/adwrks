/**
 * Phase B2.3 — isolated PostgreSQL integration (atomic + budget). Not live Supabase.
 * Run: cd web && set VISIBILITY_PG_AUTO_DOCKER=1&& node scripts/professional-audit-b2.3-pg.integration.mjs
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtureSql = path.join(root, "supabase", "professional-audit-pg-minimal-fixture.sql");
const visibilitySql = path.join(root, "supabase", "visibility-budget.sql");
const monthlySql = path.join(root, "supabase", "professional-audit-budget-monthly.sql");
const atomicSql = path.join(root, "supabase", "professional-audit-b2.3-install.sql");

async function loadPg() {
  return import("pg");
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function dockerUrl() {
  if (process.env.PROFESSIONAL_AUDIT_PG_URL?.trim()) return process.env.PROFESSIONAL_AUDIT_PG_URL.trim();
  if (process.env.VISIBILITY_PG_AUTO_DOCKER !== "1") return null;
  const name = "adwrks-professional-audit-b23-test";
  const existing = spawnSync("docker", ["inspect", "-f", "{{.State.Running}}", name], { encoding: "utf8" });
  if (existing.stdout?.trim() === "true") {
    const portProbe = spawnSync("docker", ["port", name, "5432/tcp"], { encoding: "utf8" });
    const m = portProbe.stdout?.match(/:(\d+)$/m);
    if (m) return `postgresql://postgres:postgres@127.0.0.1:${m[1]}/postgres`;
  }
  spawnSync("docker", ["rm", "-f", name], { stdio: "ignore" });
  const port = process.env.PROFESSIONAL_AUDIT_PG_PORT || "5437";
  const run = spawnSync(
    "docker",
    [
      "run",
      "-d",
      "--name",
      name,
      "-e",
      "POSTGRES_PASSWORD=postgres",
      "-p",
      `${port}:5432`,
      "postgres:17",
    ],
    { encoding: "utf8" },
  );
  if (run.status !== 0) {
    console.error("DOCKER_START_FAIL", run.stderr?.trim());
    return null;
  }
  spawnSync("powershell", ["-Command", "Start-Sleep -Seconds 10"], { stdio: "ignore" });
  return `postgresql://postgres:postgres@127.0.0.1:${port}/postgres`;
}

async function rpc(client, fn, body) {
  const vals = Object.values(body);
  const placeholders = vals.map((_, i) => `$${i + 1}`).join(", ");
  const res = await client.query(`select public.${fn}(${placeholders}) as result`, vals);
  return res.rows[0]?.result;
}

async function ensureRoles(admin) {
  for (const role of ["anon", "authenticated", "service_role"]) {
    try {
      await admin.query(`create role ${role}`);
    } catch (e) {
      if (e?.code !== "42710") throw e;
    }
  }
}

async function main() {
  const url = dockerUrl();
  if (!url) {
    console.error("PG_INTEGRATION_FAIL: set VISIBILITY_PG_AUTO_DOCKER=1 or PROFESSIONAL_AUDIT_PG_URL");
    process.exit(2);
  }

  const { Client, Pool } = await loadPg();
  const admin = new Client({ connectionString: url });
  await admin.connect();
  await admin.query("drop schema if exists public cascade");
  await admin.query("create schema public");
  await ensureRoles(admin);
  await admin.query(readFileSync(fixtureSql, "utf8"));
  await admin.query(readFileSync(visibilitySql, "utf8"));
  const visSig = await admin.query(
    `select pg_get_function_identity_arguments(p.oid) as args
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'visibility_reserve_full_check'`,
  );
  assert(visSig.rows[0]?.args, "visibility_reserve_full_check exists before monthly");
  await admin.query(readFileSync(monthlySql, "utf8"));
  const visSig2 = await admin.query(
    `select pg_get_function_identity_arguments(p.oid) as args
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'visibility_reserve_full_check'`,
  );
  assert(visSig.rows[0].args === visSig2.rows[0].args, "public visibility RPC signature unchanged after monthly");
  await admin.query(readFileSync(atomicSql, "utf8"));

  const checkId = "11111111-1111-1111-1111-111111111111";
  const state = {
    schemaVersion: "b2.3",
    progress: { queue: ["technical_seo", "pagespeed", "tracking_tags"], completed: [], running: null },
    modules: [],
    input: {
      websiteUrl: "https://example.co.il",
      moduleIds: ["technical_seo", "pagespeed", "tracking_tags"],
      market: { countryCode: "IL", language: "he" },
    },
  };
  await admin.query(
    `insert into agency_check_runs (check_id, tool_id, lane, data_lane, website_url, status, result_json, components)
     values ($1, 'professional_audit', 'professional', 'preview', 'https://example.co.il', 'pending', $2::jsonb, '["technical_seo","pagespeed","tracking_tags"]'::jsonb)`,
    [checkId, JSON.stringify(state)],
  );

  const wrongLane = await rpc(admin, "professional_audit_claim_module", {
    p_check_id: checkId,
    p_data_lane: "prod",
    p_lease_seconds: 90,
  });
  assert(wrongLane.ok === false && wrongLane.reason === "not_found", `data_lane isolation ${JSON.stringify(wrongLane)}`);

  const pool = new Pool({ connectionString: url, max: 10 });
  const parallelClaims = await Promise.all(
    Array.from({ length: 10 }, async () => {
      const c = await pool.connect();
      try {
        return await rpc(c, "professional_audit_claim_module", {
          p_check_id: checkId,
          p_data_lane: "preview",
          p_lease_seconds: 90,
        });
      } finally {
        c.release();
      }
    }),
  );
  const winners = parallelClaims.filter((r) => r.ok === true && r.done === false);
  assert(winners.length === 1, `concurrent claim single winner (got ${winners.length})`);
  const execId = winners[0].execution_id;
  const modId = winners[0].module_id;

  const stale = await rpc(admin, "professional_audit_complete_module", {
    p_check_id: checkId,
    p_data_lane: "preview",
    p_execution_id: "22222222-2222-2222-2222-222222222222",
    p_module_result: { moduleId: modId, status: "completed", dataSourceLabel: "live" },
  });
  assert(stale.ok === false && stale.reason === "stale_execution", "stale execution token");

  const hb = await rpc(admin, "professional_audit_heartbeat", {
    p_check_id: checkId,
    p_data_lane: "preview",
    p_execution_id: execId,
    p_extend_seconds: 45,
  });
  assert(hb.ok === true, "heartbeat");

  const complete = await rpc(admin, "professional_audit_complete_module", {
    p_check_id: checkId,
    p_data_lane: "preview",
    p_execution_id: execId,
    p_module_result: {
      moduleId: modId,
      status: "completed",
      dataSourceLabel: "live",
      provider: "test",
      checkedAt: new Date().toISOString(),
      summary: "ok",
      limitations: [],
      payload: {},
    },
  });
  assert(complete.ok === true, "complete module");

  const resume = await rpc(admin, "professional_audit_claim_module", {
    p_check_id: checkId,
    p_data_lane: "preview",
    p_lease_seconds: 90,
  });
  assert(resume.ok === true && resume.done === false, "resume next module");

  const idem1 = await rpc(admin, "professional_audit_register_run", {
    p_idempotency_key: "idem-key-phase-b23-12345678",
    p_data_lane: "preview",
    p_check_id: checkId,
  });
  const idem2 = await rpc(admin, "professional_audit_register_run", {
    p_idempotency_key: "idem-key-phase-b23-12345678",
    p_data_lane: "preview",
    p_check_id: checkId,
  });
  assert(idem1.duplicate === false && idem2.duplicate === true, "duplicate run idempotency");

  const day = "2026-03-01";
  const proCap = 5_000_000;
  const monthCap = 50_000_000;
  const perRun = 500_000;
  const runPro = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const proReserve = await rpc(admin, "visibility_reserve_full_check", {
    p_day: day,
    p_run_id: runPro,
    p_reserve_micros: perRun,
    p_lane: "professional",
    p_prod_cap: proCap,
    p_qa_cap: proCap,
    p_pending_cap: 10_000_000,
    p_tool_id: "professional_audit",
    p_tool_cap: proCap,
  });
  assert(proReserve.ok === true, "professional budget reserve");

  const monthBlock = await rpc(admin, "professional_audit_assert_monthly_cap", {
    p_month: "2026-03",
    p_lane: "professional",
    p_add_micros: monthCap + 1,
    p_monthly_cap_micros: monthCap,
  });
  assert(monthBlock.ok === false, "monthly cap");

  const pubReserve = await rpc(admin, "visibility_reserve_full_check", {
    p_day: day,
    p_run_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    p_reserve_micros: 10000,
    p_lane: "prod",
    p_prod_cap: 1_000_000,
    p_qa_cap: 500_000,
    p_pending_cap: 10_000_000,
    p_tool_id: "visibility_free",
    p_tool_cap: 1_000_000,
  });
  assert(pubReserve.ok === true, "public lane separate");

  const leaseCheckId = "33333333-3333-3333-3333-333333333333";
  await admin.query(
    `insert into agency_check_runs (check_id, tool_id, lane, data_lane, website_url, status, result_json, components)
     values ($1, 'professional_audit', 'professional', 'preview', 'https://lease.test', 'pending', $2::jsonb, '["technical_seo"]'::jsonb)`,
    [
      leaseCheckId,
      JSON.stringify({
        schemaVersion: "b2.3",
        progress: { queue: ["technical_seo"], completed: [], running: "technical_seo", executionId: execId, leaseUntil: new Date(Date.now() - 60_000).toISOString() },
        modules: [],
        input: { websiteUrl: "https://lease.test", moduleIds: ["technical_seo"], market: { countryCode: "IL", language: "he" } },
      }),
    ],
  );
  const afterLease = await rpc(admin, "professional_audit_claim_module", {
    p_check_id: leaseCheckId,
    p_data_lane: "preview",
    p_lease_seconds: 90,
  });
  assert(afterLease.ok === true && afterLease.done === false, "lease expiration allows reclaim");

  const capDay = "2026-03-10";
  const dailyExhaust = await rpc(admin, "visibility_reserve_full_check", {
    p_day: capDay,
    p_run_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    p_reserve_micros: proCap,
    p_lane: "professional",
    p_prod_cap: proCap,
    p_qa_cap: proCap,
    p_pending_cap: 10_000_000,
    p_tool_id: "professional_audit",
    p_tool_cap: proCap,
  });
  assert(dailyExhaust.ok === true, "daily reserve toward cap");
  const dailyBlock = await rpc(admin, "visibility_reserve_full_check", {
    p_day: capDay,
    p_run_id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    p_reserve_micros: 1,
    p_lane: "professional",
    p_prod_cap: proCap,
    p_qa_cap: proCap,
    p_pending_cap: 10_000_000,
    p_tool_id: "professional_audit",
    p_tool_cap: proCap,
  });
  assert(dailyBlock.ok === false, "daily cap blocks further professional reserve");

  const perRunBlock = await rpc(admin, "visibility_reserve_full_check", {
    p_day: "2026-03-02",
    p_run_id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    p_reserve_micros: perRun + 1,
    p_lane: "professional",
    p_prod_cap: proCap,
    p_qa_cap: proCap,
    p_pending_cap: 10_000_000,
    p_tool_id: "professional_audit",
    p_tool_cap: perRun,
  });
  assert(perRunBlock.ok === false, "per-run tool cap");

  const budgetParallel = await Promise.all(
    Array.from({ length: 4 }, async (_, i) => {
      const c = await pool.connect();
      try {
        return await rpc(c, "visibility_reserve_full_check", {
          p_day: "2026-03-03",
          p_run_id: `ffffffff-ffff-4fff-8fff-fffffffffff${i}`,
          p_reserve_micros: 100_000,
          p_lane: "professional",
          p_prod_cap: proCap,
          p_qa_cap: proCap,
          p_pending_cap: 10_000_000,
          p_tool_id: "professional_audit",
          p_tool_cap: proCap,
        });
      } finally {
        c.release();
      }
    }),
  );
  assert(budgetParallel.every((r) => r.ok === true), "concurrent professional budget reserves");

  const rpcSigs = [
    "professional_audit_lookup_idempotency(text,text)",
    "professional_audit_register_run(text,text,uuid)",
    "professional_audit_claim_module(uuid,text,integer)",
    "professional_audit_complete_module(uuid,text,uuid,jsonb)",
    "professional_audit_heartbeat(uuid,text,uuid,integer)",
    "professional_audit_cancel_remaining(uuid,text)",
    "professional_audit_assert_monthly_cap(text,text,bigint,bigint)",
  ];
  for (const role of ["anon", "authenticated"]) {
    for (const sig of rpcSigs) {
      const priv = await admin.query(`select has_function_privilege($1, $2, 'execute') as ok`, [`${role}`, `public.${sig}`]);
      assert(priv.rows[0]?.ok === false, `${role} cannot execute ${sig}`);
    }
  }
  const spCfg = await admin.query(
    `select p.proname, p.proconfig
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname like 'professional_audit_%'`,
  );
  for (const row of spCfg.rows) {
    const cfg = row.proconfig || [];
    assert(
      cfg.some((c) => typeof c === "string" && c.startsWith("search_path=")),
      `search_path hardened: ${row.proname}`,
    );
  }

  await rpc(admin, "professional_audit_cancel_remaining", {
    p_check_id: checkId,
    p_data_lane: "preview",
  });

  await admin.end();
  await pool.end();
  console.log("PROFESSIONAL_AUDIT_B23_PG_INTEGRATION_OK");
}

main().catch((err) => {
  console.error("PROFESSIONAL_AUDIT_B23_PG_INTEGRATION_FAIL", err);
  process.exit(1);
});