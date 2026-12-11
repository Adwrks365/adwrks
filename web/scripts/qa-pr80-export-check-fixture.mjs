/**
 * Export stored professional audit run → client-safe fixture JSON (no re-scan).
 * Requires SUPABASE service env from web/.env.local (Preview lane).
 *
 *   cd web
 *   node scripts/qa-pr80-export-check-fixture.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CHECK_ID = process.env.PR80_SAMPLE_CHECK_ID || "ddf76e24-7335-4b6f-851f-3c422526081c";
const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../migration-audit/site-check/pr80-qa");

function loadEnvLocal() {
  const webDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
  for (const name of [".env.local", ".env.agency-qa.local", ".env.vercel.psi.pull"]) {
  try {
    const raw = readFileSync(path.join(webDir, name), "utf8");
    for (const line of raw.split("\n")) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (!m) continue;
      if (!process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
    }
  } catch {
  /* optional */
  }
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const lane = process.env.AGENCY_DATA_LANE?.trim() || "preview";
process.env.AGENCY_DATA_LANE = lane;

if (!url || !key) {
  console.error("EXPORT_FIXTURE_FAIL missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(2);
}

const { createClient } = await import("@supabase/supabase-js");
const supabase = createClient(url, key);

const { data, error } = await supabase
  .from("agency_check_runs")
  .select("check_id, website_url, status, result_json, created_at, completed_at, data_lane")
  .eq("check_id", CHECK_ID)
  .eq("tool_id", "professional_audit")
  .eq("data_lane", lane)
  .maybeSingle();

if (error || !data) {
  console.error("EXPORT_FIXTURE_FAIL run not found", lane, CHECK_ID, error?.message);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, `check-${CHECK_ID}-client-report.fixture.json`);
writeFileSync(
  outPath,
  JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      checkId: CHECK_ID,
      dataLane: lane,
      websiteUrl: data.website_url,
      result_json: data.result_json,
      created_at: data.created_at,
      completed_at: data.completed_at,
    },
    null,
    2,
  ),
  "utf8",
);
console.log("Wrote", outPath);