/**
 * Deep probe: HTML + corpus snippets for GA4/Ads IDs on adwrks.co.il
 */
import { fetchPublicHtml } from "../src/lib/site-check/fetch-page.ts";
import { fetchSameOriginScriptCorpus } from "../src/lib/tracking-tags/fetch-script-corpus.ts";
import { analyzeTrackingTagsHtml } from "../src/lib/tracking-tags/detect.ts";

const url = "https://adwrks.co.il/";
const fetched = await fetchPublicHtml(url);
if (!fetched.ok) {
  console.error("fetch failed", fetched);
  process.exit(1);
}
const corpus = await fetchSameOriginScriptCorpus(fetched.html, fetched.url, {
  maxFetches: 12,
  fetchesUsed: 1,
  deadlineMs: Date.now() + 25_000,
});
const systems = analyzeTrackingTagsHtml(fetched.html, corpus.corpus);
const hay = `${fetched.html}\n${corpus.corpus}`;
for (const needle of ["G-T4TE22LLC1", "AW-11221673873", "gtag", "googletagmanager"]) {
  console.log(needle, hay.includes(needle));
}
console.log("scriptsFetched", corpus.scriptsFetched, "corpusKB", Math.round(corpus.corpusBytes / 1024));
console.log(
  "ga4",
  systems.find((s) => s.id === "ga4"),
  "ads",
  systems.find((s) => s.id === "google_ads"),
);