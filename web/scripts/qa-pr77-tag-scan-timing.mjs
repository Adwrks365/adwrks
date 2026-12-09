/**
 * Tag scan wall-clock on live URL (read-only, no quota).
 */
import { runTrackingTagsScan } from "../src/lib/tracking-tags/run-scan.ts";

const url = process.argv[2] || "https://adwrks.co.il/";
const t0 = Date.now();
const r = await runTrackingTagsScan(url);
const ms = Date.now() - t0;
if (!r.ok) {
  console.error("FAIL", r);
  process.exit(1);
}
const hits = r.systems.filter((s) => s.status === "detected" || s.status === "partial").length;
console.log("PR77_TAG_TIMING", { url, ms, hits, lastLimit: r.limitationsEn?.[r.limitationsEn.length - 1] });