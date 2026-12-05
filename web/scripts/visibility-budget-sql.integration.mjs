/**
 * Integration tests for visibility_budget_* SQL functions (local Postgres only).
 *
 * Prerequisites:
 *   1. Local Postgres (e.g. `supabase start` or Docker) with DATABASE_URL set.
 *   2. Apply migration: psql $DATABASE_URL -f web/supabase/migrations/20261205120000_visibility_budget.sql
 *   3. npm install pg   (dev dependency, optional)
 *
 * Run:
 *   $env:DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres"
 *   node web/scripts/visibility-budget-sql.integration.mjs
 *
 * Do NOT point at Insytix / NexEstate / production Supabase without owner approval.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATABASE_URL = process.env.DATABASE_URL?.trim();

if (!DATABASE_URL) {
  console.error("Set DATABASE_URL to a local/isolated Postgres instance.");
  process.exit(1);
}

if (/wogiywmqsluwqpacmeca|nexestate/i.test(DATABASE_URL)) {
  console.error("Refusing to run against blocked remote project URLs.");
  process.exit(1);
}

const pg = await import("pg").catch(() => null);
if (!pg?.default?.Pool) {
  console.error("Install pg: npm install pg --save-dev (in web/)");
  process.exit(1);
}

const pool = new pg.default.Pool({ connectionString: DATABASE_URL });

async function rpc(fn, params) {
  const keys = Object.keys(params);
  const placeholders = keys.map((_, i) => `$${i + 1}`).join(", ");
  const sql = `select public.${fn}(${placeholders}) as result`;
  const { rows } = await pool.query(sql, keys.map((k) => params[k]));
  return rows[0]?.result;
}

async function assertAnonCannotExecute() {
  const client = await pool.connect();
  try {
    await client.query("set role anon");
    let denied = false;
    try {
      await client.query(
        `select public.visibility_budget_acquire($1::date, 1, 0.1::numeric, 20, 5::numeric)`,
        ["2099-01-01"],
      );
    } catch {
      denied = true;
    }
    if (!denied) throw new Error("anon was able to execute visibility_budget_acquire");
    await client.query("reset role");
  } finally {
    client.release();
  }
}

async function main() {
  const day = "2099-06-01";
  await pool.query("delete from public.visibility_budget_reservations where day_key = $1", [day]);
  await pool.query("delete from public.visibility_budget_daily where day_key = $1", [day]);

  const acq = await rpc("visibility_budget_acquire", {
    p_day: day,
    p_report_delta: 1,
    p_reserve_usd: 0.25,
    p_max_reports: 20,
    p_max_spend_usd: 5,
  });
  if (!acq?.ok) throw new Error(`acquire failed: ${JSON.stringify(acq)}`);
  const id = acq.reservation_id;

  const parallel = await Promise.all(
    Array.from({ length: 4 }, () =>
      rpc("visibility_budget_acquire", {
        p_day: day,
        p_report_delta: 1,
        p_reserve_usd: 0.25,
        p_max_reports: 3,
        p_max_spend_usd: 5,
      }),
    ),
  );
  const okCount = parallel.filter((r) => r?.ok).length;
  if (okCount > 2) throw new Error(`expected at most 2 extra under cap 3, got ${okCount}`);

  const fin1 = await rpc("visibility_budget_finalize", {
    p_reservation_id: id,
    p_committed_usd: 0.35,
  });
  const fin2 = await rpc("visibility_budget_finalize", {
    p_reservation_id: id,
    p_committed_usd: 0.35,
  });
  if (!fin1?.ok || fin1.over_budget !== true) throw new Error("expected overrun finalize");
  if (!fin2?.noop) throw new Error("second finalize should be idempotent noop");

  const relId = (
    await rpc("visibility_budget_acquire", {
      p_day: day,
      p_report_delta: 0,
      p_reserve_usd: 0.1,
      p_max_reports: 20,
      p_max_spend_usd: 5,
    })
  )?.reservation_id;
  await rpc("visibility_budget_release", { p_reservation_id: relId });
  const rel2 = await rpc("visibility_budget_release", { p_reservation_id: relId });
  if (!rel2?.noop) throw new Error("double release should noop");

  await assertAnonCannotExecute();

  console.log("visibility-budget SQL integration: OK");
  await pool.end();
}

main().catch(async (err) => {
  console.error(err);
  await pool.end().catch(() => undefined);
  process.exit(1);
});