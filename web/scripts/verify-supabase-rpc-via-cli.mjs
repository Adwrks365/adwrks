/**
 * RPC QA (qa lane) using Supabase CLI api-keys — does not print secrets.
 */
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REF = "zdtdypwndphsytdsckto";
const dir = path.dirname(fileURLToPath(import.meta.url));

const keysRun = spawnSync(
  "npx supabase@latest projects api-keys --remote " + REF + " -o json",
  { encoding: "utf8", cwd: path.join(dir, ".."), shell: true },
);
const raw = keysRun.stdout?.trim();
const start = raw?.indexOf("[");
if (start == null || start < 0) {
  console.error("SUPABASE_RPC_CLI_FAIL api_keys", keysRun.stderr?.slice(0, 200));
  process.exit(1);
}
const keys = JSON.parse(raw.slice(start));
const service = keys.find((k) => k.name === "service_role" || k.name === "service_role_key");
const anon = keys.find((k) => k.name === "anon" || k.name === "anon_key");
if (!service?.api_key) {
  console.error("SUPABASE_RPC_CLI_FAIL no_service_role");
  process.exit(1);
}

const url = `https://${REF}.supabase.co`;

async function rpc(name, body) {
  const res = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: service.api_key,
      Authorization: `Bearer ${service.api_key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12_000),
  });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, json };
}

async function rpcAnon(name, body) {
  if (!anon?.api_key) return { ok: false, status: 0, json: { reason: "no_anon_key" } };
  const res = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: anon.api_key,
      Authorization: `Bearer ${anon.api_key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8_000),
  });
  return { ok: res.ok, status: res.status, json: await res.json().catch(() => ({})) };
}

const day = new Date().toISOString().slice(0, 10);
const runId = randomUUID();
const cap = 1_000_000;

const anonTry = await rpcAnon("visibility_reserve_micros", {
  p_day: day,
  p_micros: 1000,
  p_cache_key: "anon_should_fail",
  p_lane: "qa",
  p_prod_cap: cap,
  p_qa_cap: cap,
});

const visitor = await rpc("visibility_consume_visitor_check", {
  p_day: day,
  p_user_key: `preview_rpc_${Date.now()}`,
  p_user_limit: 50,
  p_full_limit: 50,
  p_lane: "qa",
});

const reserve = await rpc("visibility_reserve_full_check", {
  p_day: day,
  p_run_id: runId,
  p_reserve_micros: 5000,
  p_lane: "qa",
  p_prod_cap: cap,
  p_qa_cap: cap,
  p_pending_cap: 2_000_000,
  p_tool_id: "qa",
  p_tool_cap: cap,
});

const settle = await rpc("visibility_settle_full_check", {
  p_day: day,
  p_run_id: runId,
  p_actual_micros: 0,
  p_lane: "qa",
});

const openAi = await rpc("visibility_reserve_provider_micros", {
  p_day: day,
  p_provider: "openai",
  p_micros: 3000,
  p_cap: 50_000,
});
if (openAi.json?.ok) {
  await rpc("visibility_settle_provider_micros", {
    p_day: day,
    p_provider: "openai",
    p_reserved_micros: 3000,
    p_actual_micros: 1000,
    p_cap: 50_000,
  });
}

const passed =
  !anonTry.ok &&
  visitor.json?.ok === true &&
  reserve.json?.ok === true &&
  settle.json?.status === "settled" &&
  openAi.json?.ok === true;

console.log(
  passed ? "SUPABASE_RPC_QA_OK" : "SUPABASE_RPC_QA_FAIL",
  {
    anonBlocked: !anonTry.ok,
    visitor: visitor.json?.ok,
    reserve: reserve.json?.ok,
    settle: settle.json?.status,
    openAiReserve: openAi.json?.ok,
  },
);

if (!passed) process.exit(1);