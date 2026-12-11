/**
 * Compare tracking detection on adwrks.co.il — public API vs direct engine (no browser).
 * Usage: cd web && npx tsx scripts/qa-pr80-adwrks-tracking-probe.mjs
 */
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TARGET = process.env.ADWRKS_TRACKING_PROBE_URL || "https://adwrks.co.il/";
const LOOPBACK = process.env.QA_LOOPBACK_ORIGIN || "http://127.0.0.1:3000";
const API_BASE = process.env.QA_BASE_URL || LOOPBACK;

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "..", "migration-audit", "site-check", "pr80-qa");

async function postPublic(url) {
  const res = await fetch(`${API_BASE}/api/tracking-tags/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  return { status: res.status, data: await res.json() };
}

async function directScan(url) {
  const { runTrackingTagsScan } = await import("../src/lib/tracking-tags/run-scan.ts");
  return runTrackingTagsScan(url);
}

async function main() {
  const report = {
    target: TARGET,
    apiBase: API_BASE,
    at: new Date().toISOString(),
    expected: { ga4: "G-T4TE22LLC1", googleAds: "AW-11221673873" },
    publicApi: null,
    direct: null,
  };

  try {
    report.direct = await directScan(TARGET);
  } catch (e) {
    report.direct = { ok: false, error: String(e) };
  }

  try {
    report.publicApi = await postPublic(TARGET);
  } catch (e) {
    report.publicApi = { error: String(e) };
  }

  const systems = report.direct?.ok ? report.direct.systems : [];
  const ga4 = systems.find((s) => s.id === "ga4");
  const ads = systems.find((s) => s.id === "google_ads");
  report.summary = {
    checked: systems.length,
    detected: systems.filter((s) => s.status === "detected").length,
    partial: systems.filter((s) => s.status === "partial").length,
    notFound: systems.filter((s) => s.status === "not_found").length,
    ga4: ga4 ? { status: ga4.status, publicId: ga4.publicId } : null,
    google_ads: ads ? { status: ads.status, publicId: ads.publicId } : null,
  };

  await mkdir(outDir, { recursive: true });
  const outFile = path.join(outDir, "adwrks-tracking-probe.json");
  await writeFile(outFile, JSON.stringify(report, null, 2), "utf8");
  console.log("Wrote", outFile);
  console.log(JSON.stringify(report.summary, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});