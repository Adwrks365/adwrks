/**
 * Wave 2 content enrichment QA.
 * Usage: npx tsx scripts/qa-content-cluster-wave2-content.mjs
 */
import { getContentByPath } from "../src/lib/content/loader.ts";
import { prepareArticleBodyHtml } from "../src/lib/content/article.ts";
import {
  CLUSTER_WAVE2_PATHS,
  CLUSTER_WAVE2_MARKER,
} from "../src/lib/content/article-cluster-wave2-content-2026.ts";

let failed = 0;

for (const path of CLUSTER_WAVE2_PATHS) {
  const locale = path.startsWith("/en/") ? "en" : "he";
  const row = getContentByPath(path, locale);
  if (!row) {
    console.error(`FAIL missing: ${path}`);
    failed++;
    continue;
  }
  const before = row.date;
  const { html } = prepareArticleBodyHtml(row.content, locale, path);
  const after = getContentByPath(path, locale)?.date;
  if (before !== after) {
    console.error(`FAIL publish date changed: ${path}`);
    failed++;
  }
  if (!html.includes(CLUSTER_WAVE2_MARKER)) {
    console.error(`FAIL wave2 block missing: ${path}`);
    failed++;
    continue;
  }
  if (!html.includes("adwrks-cluster-wave2__title")) {
    console.error(`FAIL wave2 heading missing: ${path}`);
    failed++;
  }
  console.log(`OK ${path}`);
}

console.log(failed ? `\n${failed} failure(s)` : "\nWave 2 content checks passed.");
process.exit(failed ? 1 : 0);