/**
 * Concurrent claim tests — isolated PostgreSQL only (not live Supabase).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const agencySql = path.join(root, "supabase", "agency-admin-phase-b1.sql");
const monthlySql = path.join(root, "supabase", "professional-audit-budget-monthly.sql");
const atomicSql = path.join(root, "supabase", "professional-audit-b2.3-install.sql");

async function loadPg() {
  try {
    return await import("pg");
  } catch {
    console.error("PG_INTEGRATION_SKIP: npm i pg");
    process.exit(2);
  }
}

function dockerUrl() {
  if (process.env.PROFESSIONAL_AUDIT_PG_URL) return process.env.PROFESSIONAL_AUDIT_PG_URL;
  if (process.env.VISIBILITY_PG_AUTO_DOCKER !== "1") return null;
  const name = "adwrks-professional-audit-atomic-test";
  spawnSync("docker", ["rm", "-f", name], { stdio: "ignore" });
  const run = spawnSync(
    "docker",
    ["run", "-d", "--name", name, "-e", "POSTGRES_PASSWORD=postgres", "-p", "5435:5432", "postgres:17"],
    { encoding: "utf8" },
  );
  if (run.status !== 0) process.exit(2);
  spawnSync("powershell", ["-Command", "Start-Sleep -Seconds 8"], { stdio: "ignore" });
  return "postgresql://postgres:postgres@127.0.0.1:5435/postgres";
}

async function rpc(client, fn, body) {
  const vals = Object.values(body);
  const placeholders = vals.map((_, i) => `$${i + 1}`).join(", ");
  const q = `select public.${fn}(${placeholders}) as result`;
  const res = await client.query(q, vals);
  return res.rows[0]?.result;
}

async function main() {
  const url = dockerUrl();
  if (!url) {
    console.log("PG_INTEGRATION_SKIP: set VISIBILITY_PG_AUTO_DOCKER=1 or PROFESSIONAL_AUDIT_PG_URL");
    process.exit(0);
  }
  const { Client } = await loadPg();
  const admin = new Client({ connectionString: url });
  await admin.connect();
  await admin.query("drop schema if exists public cascade");
  await admin.query("create schema public");
  await admin.query("create schema if not exists auth");
  await admin.query("create table if not exists auth.users (id uuid primary key)");
  await admin.query("insert into auth.users (id) values (gen_random_uuid()) on conflict do nothing");
  for (const role of ["anon", "authenticated", "service_role"]) {
    try {
      await admin.query(`create role ${role}`);
    } catch (e) {
      if (e?.code !== "42710") throw e;
    }
  }
  await admin.query(readFileSync(agencySql, "utf8"));
  await admin.query(readFileSync(monthlySql, "utf8"));
  await admin.query(readFileSync(atomicSql, "utf8"));

  const checkId = "11111111-1111-1111-1111-111111111111";
  const state = {
    schemaVersion: "b2.3",
    progress: { queue: ["technical_seo", "pagespeed"], completed: [], running: null },
    modules: [],
    input: { websiteUrl: "https://example.co.il", moduleIds: ["technical_seo", "pagespeed"], market: { countryCode: "IL", language: "he" } },
  };
  await admin.query(
    `insert into agency_check_runs (check_id, tool_id, lane, data_lane, website_url, status, result_json, components)
     values ($1, 'professional_audit', 'professional', 'preview', 'https://example.co.il', 'pending', $2::jsonb, '["technical_seo","pagespeed"]'::jsonb)`,
    [checkId, JSON.stringify(state)],
  );

  const clients = await Promise.all(
    Array.from({ length: 8 }, async () => {
      const c = new Client({ connectionString: url });
      await c.connect();
      return c;
    }),
  );

  const claims = await Promise.all(
    clients.map((c) =>
      rpc(c, "professional_audit_claim_module", {
        p_check_id: checkId,
        p_data_lane: "preview",
        p_lease_seconds: 90,
      }),
    ),
  );

  const winners = claims.filter((r) => r.ok === true && r.done === false);
  if (winners.length !== 1) {
    console.error("CONCURRENT_CLAIM_FAIL", { winners: winners.length, claims });
    process.exit(1);
  }
  const execId = winners[0].execution_id;
  const modId = winners[0].module_id;

  const stale = await rpc(admin, "professional_audit_complete_module", {
    p_check_id: checkId,
    p_data_lane: "preview",
    p_execution_id: "22222222-2222-2222-2222-222222222222",
    p_module_result: { moduleId: modId, status: "completed", dataSourceLabel: "live" },
  });
  if (stale.ok !== false || stale.reason !== "stale_execution") {
    console.error("STALE_COMPLETE_FAIL", stale);
    process.exit(1);
  }

  const done = await rpc(admin, "professional_audit_complete_module", {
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
  if (done.ok !== true) {
    console.error("COMPLETE_FAIL", done);
    process.exit(1);
  }

  const idem = await rpc(admin, "professional_audit_register_run", {
    p_idempotency_key: "test-idem-key-12345678",
    p_data_lane: "preview",
    p_check_id: checkId,
  });
  const idem2 = await rpc(admin, "professional_audit_register_run", {
    p_idempotency_key: "test-idem-key-12345678",
    p_data_lane: "preview",
    p_check_id: checkId,
  });
  if (idem.duplicate !== false || idem2.duplicate !== true || idem2.check_id !== checkId) {
    console.error("IDEMPOTENCY_FAIL", idem, idem2);
    process.exit(1);
  }

  await admin.end();
  console.log("PROFESSIONAL_AUDIT_ATOMIC_PG_OK");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});