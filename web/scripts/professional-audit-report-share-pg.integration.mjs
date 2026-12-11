/**
 * Isolated PG tests for professional audit report share SQL (not live Supabase).
 * Run: cd web && set VISIBILITY_PG_AUTO_DOCKER=1&& node scripts/professional-audit-report-share-pg.integration.mjs
 */
import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtureSql = path.join(root, "supabase", "professional-audit-pg-minimal-fixture.sql");
const shareSql = path.join(root, "supabase", "professional-audit-report-share-install.sql");

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function hashToken(token) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

async function dockerUrl() {
  if (process.env.PROFESSIONAL_AUDIT_PG_URL?.trim()) return process.env.PROFESSIONAL_AUDIT_PG_URL.trim();
  if (process.env.VISIBILITY_PG_AUTO_DOCKER !== "1") return null;
  const name = "adwrks-pa-share-test";
  spawnSync("docker", ["rm", "-f", name], { stdio: "ignore" });
  const port = process.env.PROFESSIONAL_AUDIT_PG_PORT || "5438";
  const run = spawnSync(
    "docker",
    ["run", "-d", "--name", name, "-e", "POSTGRES_PASSWORD=postgres", "-p", `${port}:5432`, "postgres:17"],
    { encoding: "utf8" },
  );
  if (run.status !== 0) return null;
  spawnSync("powershell", ["-Command", "Start-Sleep -Seconds 8"], { stdio: "ignore" });
  return `postgresql://postgres:postgres@127.0.0.1:${port}/postgres`;
}

async function main() {
  const url = await dockerUrl();
  if (!url) {
    console.error("SHARE_PG_SKIP set VISIBILITY_PG_AUTO_DOCKER=1 or PROFESSIONAL_AUDIT_PG_URL");
    process.exit(2);
  }
  const { default: pg } = await import("pg");
  const Client = pg.Client;
  const admin = new Client({ connectionString: url });
  await admin.connect();
  await admin.query("create extension if not exists pgcrypto");
  await admin.query("drop schema public cascade; create schema public;");
  for (const role of ["anon", "authenticated", "service_role"]) {
    try {
      await admin.query(`create role ${role}`);
    } catch (e) {
      if (e?.code !== "42710") throw e;
    }
  }
  await admin.query(readFileSync(fixtureSql, "utf8"));
  await admin.query(readFileSync(shareSql, "utf8"));

  const checkId = "ddf76e24-7335-4b6f-851f-3c422526081c";
  await admin.query(
    `insert into public.agency_check_runs (check_id, tool_id, data_lane, website_url, status, result_json)
     values ($1, 'professional_audit', 'preview', 'https://example.test', 'completed', '{}'::jsonb)
     on conflict do nothing`,
    [checkId],
  );

  const token = randomBytes(24).toString("hex");
  const th = hashToken(token);
  const expires = new Date(Date.now() + 86400000).toISOString();
  await admin.query(
    `insert into public.professional_audit_report_share (check_id, data_lane, token_hash, expires_at)
     values ($1, 'preview', $2, $3)`,
    [checkId, th, expires],
  );

  const ok = await admin.query(`select public.professional_audit_resolve_share($1) as j`, [th]);
  assert(ok.rows[0].j.ok === true, "resolve share");

  const wrong = await admin.query(`select public.professional_audit_resolve_share($1) as j`, [hashToken("bad")]);
  assert(wrong.rows[0].j.ok === false, "wrong token");

  await admin.query(`update public.professional_audit_report_share set revoked_at = now() where token_hash = $1`, [th]);
  const revoked = await admin.query(`select public.professional_audit_resolve_share($1) as j`, [th]);
  assert(revoked.rows[0].j.ok === false, "revoked");

  const anon = new Client({ connectionString: url });
  await anon.connect();
  try {
    await anon.query(`set role anon`);
    await anon.query(`insert into public.professional_audit_report_share (check_id, data_lane, token_hash, expires_at)
      values ($1, 'preview', $2, now() + interval '1 day')`, [checkId, hashToken("x")]);
    assert(false, "anon insert should fail");
  } catch {
    /* expected */
  }
  await anon.end();

  const bucket = `qa:${Date.now()}`;
  for (let i = 0; i < 30; i++) {
    const r = await admin.query(`select public.professional_audit_public_share_rate($1, 30, 60) as j`, [bucket]);
    assert(r.rows[0].j.allowed === true, "rate under limit");
  }
  const blocked = await admin.query(`select public.professional_audit_public_share_rate($1, 30, 60) as j`, [bucket]);
  assert(blocked.rows[0].j.allowed === false, "rate blocked");

  await admin.end();
  console.log("SHARE_PG_OK");
}

main().catch((e) => {
  console.error("SHARE_PG_FAIL", e.message);
  process.exit(1);
});