import { runSiteCheck } from "../src/lib/site-check/run-scan.ts";

const url = process.argv[2] ?? "https://adwrks.co.il/";
const t0 = Date.now();
const r = await runSiteCheck(url, "he");
console.log(JSON.stringify({ ms: Date.now() - t0, ok: r.ok, ...(r.ok ? {
  model: r.businessProfile?.businessModel,
  areas: r.businessProfile?.serviceAreas,
  physical: r.businessProfile?.physicalLocation,
  offerings: r.businessProfile?.offerings,
  phrases: r.suggestedSearchPhrases?.map((p) => p.text),
  pagesScanned: r.pagesScanned,
} : { reason: r.reason }) }, null, 2));