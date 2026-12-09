/**
 * Read-only direct scan (no API server, no quota). stdout JSON for QA / delivery.
 * Usage: node scripts/qa-pr77-scan-direct.mjs
 */
import { runTrackingTagsScan } from "../src/lib/tracking-tags/run-scan.ts";
import { runLeadReadinessScan } from "../src/lib/lead-readiness/run-scan.ts";

const SITES = [
  "https://adwrks.co.il/",
  "https://sov-spa.co.il/",
  "https://express-hovalot.co.il/",
];

function tagSummary(report) {
  if (!report?.ok) return { ok: false, reason: report?.reason };
  return {
    ok: true,
    pages: report.scannedPages,
    summary: {
      detected: report.summaryDetected,
      partial: report.summaryPartial,
      notFound: report.summaryNotFound,
      unverified: report.summaryUnverified,
    },
    hits: report.systems
      .filter((s) => s.status === "detected" || s.status === "partial")
      .map((s) => ({ id: s.id, status: s.status, publicId: s.publicId })),
  };
}

function leadSummary(report) {
  if (!report?.ok) return { ok: false, reason: report?.reason };
  return {
    ok: true,
    siteKind: report.siteKind,
    pages: report.scannedPages,
    urls: report.scannedPageUrls,
    score: report.readinessScore,
    maxReachable: report.scoreMaxReachable,
    confidence: report.scoreConfidence,
    breakdown: report.scoreBreakdown.map((l) => ({
      id: l.id,
      pts: `${l.points}/${l.maxPoints}`,
    })),
    channels: report.channels,
  };
}

async function main() {
  const out = [];
  for (const url of SITES) {
    const tags = await runTrackingTagsScan(url);
    const leads = await runLeadReadinessScan(url);
    out.push({ url, tags: tagSummary(tags), leads: leadSummary(leads) });
  }
  console.log("PR77_DIRECT_SCAN_JSON", JSON.stringify(out, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});