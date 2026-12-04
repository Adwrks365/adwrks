/**
 * POST /api/site-check/ against a running server (same path as production UI).
 * Usage: SITE_CHECK_USAGE_SECRET=local-qa QA_BASE_URL=http://localhost:3100 node scripts/site-check-api-e2e.mjs <url>
 */
const base = (process.env.QA_BASE_URL ?? "http://localhost:3100").replace(/\/$/, "");
const url = process.argv[2] ?? "https://adwrks.co.il/";

const res = await fetch(`${base}/api/site-check/`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ url, locale: "he" }),
});
const data = await res.json();
console.log(res.status, JSON.stringify(data.ok ? {
  pages: data.pagesScanned,
  model: data.businessProfile?.businessModel,
  areas: data.businessProfile?.serviceAreas,
  offerings: data.businessProfile?.offerings?.slice(0, 8),
  phrases: data.suggestedSearchPhrases?.map((p) => p.text),
} : data, null, 2));
process.exit(data.ok ? 0 : 1);