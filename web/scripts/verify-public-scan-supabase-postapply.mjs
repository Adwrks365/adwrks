/**
 * Post-apply verification — objects, grants, preview-lane RPC smoke (no load).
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
const anonKey = process.env.SUPABASE_ANON_KEY?.trim();
const dbUrl = process.env.VISIBILITY_SUPABASE_DB_URL?.trim() || process.env.DATABASE_URL?.trim();

if (!url || !key) {
  console.error("PUBLIC_SCAN_POSTAPPLY missing_supabase_rest");
  process.exit(1);
}
if (!dbUrl) {
  console.error("PUBLIC_SCAN_POSTAPPLY missing_db_url");
  process.exit(1);
}

const { Client } = await import("pg");
const pg = new Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
await pg.connect();

const tables = await pg.query(
  `select table_name from information_schema.tables
   where table_schema = 'public' and table_name like 'public_scan_%' order by 1`,
);
const fns = await pg.query(
  `select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname like 'public_scan_%' order by 1`,
);
const anonExec = await pg.query(
  `select has_function_privilege('anon', 'public.public_scan_begin_scan(text,date,text,text,text,uuid,integer,integer,integer,integer,integer)', 'execute') as allowed`,
);
const svcExec = await pg.query(
  `select has_function_privilege('service_role', 'public.public_scan_begin_scan(text,date,text,text,text,uuid,integer,integer,integer,integer,integer)', 'execute') as allowed`,
);
const rls = await pg.query(
  `select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relname like 'public_scan_%' order by 1`,
);

await pg.end();

const base = url.replace(/\/$/, "");
async function rpc(authKey, name, body) {
  const res = await fetch(`${base}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: authKey,
      Authorization: `Bearer ${authKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12_000),
  });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, json };
}

const day = new Date().toISOString().slice(0, 10);
const cacheKey = "preview_smoke_" + "c".repeat(32);
const scanId = randomUUID();

const begin = await rpc(key, "public_scan_begin_scan", {
  p_lane: "preview",
  p_day: day,
  p_visitor_key: "preview_smoke_visitor_key01",
  p_tool_id: "tracking_tags",
  p_cache_key: cacheKey,
  p_scan_id: scanId,
  p_visitor_limit: 5,
  p_tool_limit: 50,
  p_combined_limit: 100,
  p_cache_ttl_seconds: 3600,
  p_inflight_ttl_seconds: 90,
});

const finish = await rpc(key, "public_scan_finish_scan", {
  p_lane: "preview",
  p_cache_key: cacheKey,
  p_scan_id: scanId,
  p_payload: { ok: true, smoke: true },
  p_outcome: "ok",
  p_cache_ttl_seconds: 3600,
  p_error_ttl_seconds: 0,
});

const hit = await rpc(key, "public_scan_begin_scan", {
  p_lane: "preview",
  p_day: day,
  p_visitor_key: "preview_smoke_visitor_key01",
  p_tool_id: "tracking_tags",
  p_cache_key: cacheKey,
  p_scan_id: randomUUID(),
  p_visitor_limit: 5,
  p_tool_limit: 50,
  p_combined_limit: 100,
  p_cache_ttl_seconds: 3600,
  p_inflight_ttl_seconds: 90,
});

let anonBlocked = true;
if (anonKey) {
  const anonTry = await rpc(anonKey, "public_scan_read_quota", {
    p_lane: "preview",
    p_day: day,
    p_visitor_key: "x",
    p_tool_id: "tracking_tags",
    p_visitor_limit: 5,
    p_tool_limit: 50,
    p_combined_limit: 100,
  });
  anonBlocked = !anonTry.ok;
}

const visitor = await rpc(key, "visibility_consume_visitor_check", {
  p_day: day,
  p_user_key: `regression_${Date.now()}`,
  p_user_limit: 50,
  p_full_limit: 50,
  p_lane: "qa",
});

const tablesOk = tables.rows.length === 5;
const passed =
  tablesOk &&
  !anonExec.rows[0]?.allowed &&
  svcExec.rows[0]?.allowed &&
  begin.json?.ok === true &&
  finish.json?.ok === true &&
  hit.json?.from_cache === true &&
  anonBlocked &&
  visitor.json?.ok === true;

console.log(
  passed ? "PUBLIC_SCAN_POSTAPPLY_OK" : "PUBLIC_SCAN_POSTAPPLY_FAIL",
  {
    tables: tables.rows.map((r) => r.table_name),
    functions: fns.rows.length,
    rlsOn: rls.rows.every((r) => r.relrowsecurity),
    anonBlocked: !anonExec.rows[0]?.allowed,
    serviceRole: svcExec.rows[0]?.allowed,
    cacheHit: hit.json?.from_cache === true,
    visibilityStillOk: visitor.json?.ok === true,
  },
);

if (!passed) process.exit(1);