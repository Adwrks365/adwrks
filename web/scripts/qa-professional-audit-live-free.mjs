/**
 * Isolated live-free module smoke (no admin session). Uses internal scanners only.
 * Usage: cd web && node scripts/qa-professional-audit-live-free.mjs [url]
 */
import { runSiteCheck } from "../src/lib/site-check/run-scan.ts";
import { runTrackingTagsScan } from "../src/lib/tracking-tags/run-scan.ts";
import { runLeadReadinessScan } from "../src/lib/lead-readiness/run-scan.ts";

const url = process.argv[2] || "https://adwrks.co.il";

console.log("Professional audit live-free QA", url);

const seo = await runSiteCheck(url, "he");
console.log("technical_seo", "ok" in seo && seo.ok === false ? seo.reason : `pages=${seo.pages?.length ?? 0}`);

const tags = await runTrackingTagsScan(url);
console.log("tracking_tags", tags.ok ? `systems=${tags.systems.length}` : tags.reason);

const leads = await runLeadReadinessScan(url);
console.log(
  "lead_readiness",
  leads.ok ? `score=${leads.readinessScore ?? "n/a"}` : leads.reason,
);

console.log("pagespeed: skipped here (requires API key + quota; exercised via admin advance)");
console.log("QA_LIVE_FREE_DONE");