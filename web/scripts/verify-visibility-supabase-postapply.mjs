/**
 * Post-apply verification: objects, privileges, controlled QA-lane RPC (no load).
 */
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
spawnSync(process.execPath, [path.join(dir, "verify-supabase-visibility-target.mjs")], {
  stdio: "inherit",
  env: process.env,
});

const url = process.env.SUPABASE_URL?.trim();
const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
const dbUrl = process.env.VISIBILITY_SUPABASE_DB_URL?.trim() || process.env.DATABASE_URL?.trim();
if (!url || !key) {
  console.error("POSTAPPLY missing_supabase_rest");
  process.exit(1);
}
if (!dbUrl) {
  console.error("POSTAPPLY missing_db_url");
  process.exit(1);
}

const { Client } = await import("pg");
const pg = new Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
await pg.connect();

const tables = await pg.query(
  `select table_name from information_schema.tables
   where table_schema = 'public' and table_name like 'visibility_%' order by 1`,
);
const fns = await pg.query(
  `select p.proname from pg_proc p
   join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname like 'visibility_%' order by 1`,
);

const anonReserve = await pg.query(
  `select has_function_privilege('anon', 'public.visibility_reserve_micros(date,bigint,text,text,bigint,bigint)', 'execute') as allowed`,
);
const svcReserve = await pg.query(
  `select has_function_privilege('service_role', 'public.visibility_reserve_micros(date,bigint,text,text,bigint,bigint)', 'execute') as allowed`,
);

await pg.end();

async function rpc(name, body) {
  const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12_000),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text.slice(0, 200) };
  }
  return { ok: res.ok, status: res.status, json };
}

const day = new Date().toISOString().slice(0, 10);
const runId = randomUUID();
const qaCap = 1_000_000;
const toolCap = 1_000_000;

const visitor = await rpc("visibility_consume_visitor_check", {
  p_day: day,
  p_user_key: `qa_rpc_smoke_${Date.now()}`,
  p_user_limit: 50,
  p_full_limit: 50,
  p_lane: "qa",
});

const reserve = await rpc("visibility_reserve_full_check", {
  p_day: day,
  p_run_id: runId,
  p_reserve_micros: 5_000,
  p_lane: "qa",
  p_prod_cap: qaCap,
  p_qa_cap: qaCap,
  p_pending_cap: 2_000_000,
  p_tool_id: "qa",
  p_tool_cap: toolCap,
});

const settle = await rpc("visibility_settle_full_check", {
  p_day: day,
  p_run_id: runId,
  p_actual_micros: 0,
  p_lane: "qa",
});

const passed =
  tables.rows.length >= 8 &&
  fns.rows.length >= 10 &&
  anonReserve.rows[0]?.allowed === false &&
  svcReserve.rows[0]?.allowed === true &&
  visitor.ok &&
  visitor.json?.ok === true &&
  reserve.ok &&
  reserve.json?.ok === true &&
  settle.ok &&
  settle.json?.status === "settled";

console.log(
  passed ? "VISIBILITY_SUPABASE_POSTAPPLY_OK" : "VISIBILITY_SUPABASE_POSTAPPLY_FAIL",
  {
    visibilityTables: tables.rows.length,
    visibilityFunctions: fns.rows.length,
    anonCanReserve: anonReserve.rows[0]?.allowed,
    serviceRoleCanReserve: svcReserve.rows[0]?.allowed,
    visitorOk: visitor.json?.ok,
    reserveOk: reserve.json?.ok,
    settleStatus: settle.json?.status,
  },
);

if (!passed) process.exit(1);