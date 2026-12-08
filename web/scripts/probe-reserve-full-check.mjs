/** One-off: probe visibility_reserve_full_check (qa lane) — no secrets printed. */
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REF = "zdtdypwndphsytdsckto";
const dir = path.dirname(fileURLToPath(import.meta.url));
const keysRun = spawnSync(`npx supabase@latest projects api-keys --remote ${REF} -o json`, {
  encoding: "utf8",
  cwd: path.join(dir, ".."),
  shell: true,
});
const raw = keysRun.stdout?.trim();
const start = raw?.indexOf("[");
const keys = JSON.parse(raw.slice(start));
const service = keys.find((k) => k.name === "service_role" || k.name === "service_role_key");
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
  });
  return { status: res.status, json: await res.json() };
}

const day = new Date().toISOString().slice(0, 10);
const cap = 1_000_000;
const reserve = Number(process.env.RESERVE_MICROS ?? "77500");
const runId = randomUUID();

const r = await rpc("visibility_reserve_full_check", {
  p_day: day,
  p_run_id: runId,
  p_reserve_micros: reserve,
  p_lane: "qa",
  p_prod_cap: cap,
  p_qa_cap: cap,
  p_pending_cap: 2_000_000,
  p_tool_id: "qa",
  p_tool_cap: cap,
});

console.log("RESERVE_PROBE", { reserve, runId, ...r });

if (r.json?.ok) {
  await rpc("visibility_settle_full_check", {
    p_day: day,
    p_run_id: runId,
    p_actual_micros: 0,
    p_lane: "qa",
  });
  console.log("SETTLED_ZERO");
}