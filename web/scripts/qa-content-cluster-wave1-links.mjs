/**
 * Wave 1 internal linking QA — enriched article HTML + routable paths.
 * Usage: npx tsx scripts/qa-content-cluster-wave1-links.mjs
 */
import { getContentByPath } from "../src/lib/content/loader.ts";
import { prepareArticleBodyHtml } from "../src/lib/content/article.ts";
import { CLUSTER_WAVE1_PATHS } from "../src/lib/content/article-cluster-wave1-linking-2026.ts";
import routable from "../src/generated/routable-path-index.json" with { type: "json" };

const TOOL_PATHS = [
  ["/בדיקת-אתר/", "/בדיקת-מהירות-אתר/", "he"],
  ["/en/website-check/", "/en/website-speed-test/", "en"],
];

const EXTRA_ARTICLE_CHECKS = [
  { path: "/בדיקת-מהירות-אתר/", locale: "he", mustInclude: ["/בדיקת-אתר/"] },
  { path: "/en/website-speed-test/", locale: "en", mustInclude: ["/en/website-check/"] },
  { path: "/seo-2026-ai-answers/", locale: "he", mustInclude: ["/בדיקת-אתר/"] },
  { path: "/en/seo-2026-ai-answers/", locale: "en", mustInclude: ["/en/website-check/"] },
];

function extractAnchors(html) {
  const re = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const out = [];
  let m;
  while ((m = re.exec(html))) {
    const text = m[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (text) out.push({ href: m[1], text });
  }
  return out;
}

function localeForPath(p) {
  return p.startsWith("/en/") ? "en" : "he";
}

const allPaths = new Set(routable.paths ?? routable);
const VISIBILITY = ["/בדיקת-אתר/", "/en/website-check/"];
let failed = 0;

function countProseLinks(html, href) {
  const needle = `href="${href}"`;
  let count = 0;
  let idx = 0;
  while ((idx = html.indexOf(needle, idx)) !== -1) {
    const blockStart = Math.max(html.lastIndexOf("<p", idx), html.lastIndexOf("<li", idx));
    if (blockStart !== -1 && blockStart < idx) count++;
    idx += needle.length;
  }
  return count;
}

function wrongLocaleHref(html, locale) {
  if (locale === "en" && html.includes('href="/בדיקת-')) return true;
  if (locale === "he" && html.includes('href="/en/website-check/')) return true;
  return false;
}

for (const p of CLUSTER_WAVE1_PATHS) {
  const locale = localeForPath(p);
  const row = getContentByPath(p, locale);
  if (!row) {
    console.error(`FAIL missing content: ${p}`);
    failed++;
    continue;
  }
  const { html } = prepareArticleBodyHtml(row.content, locale, p);
  const marker = `data-adwrks-wave1="${p}"`;
  const visibility = locale === "en" ? "/en/website-check/" : "/בדיקת-אתר/";
  if (!html.includes(marker) && !html.includes(visibility)) {
    console.error(`FAIL wave1 not applied: ${p}`);
    failed++;
    continue;
  }
  if (!allPaths.has(p)) {
    console.error(`FAIL not routable: ${p}`);
    failed++;
  }
  if (wrongLocaleHref(html, locale)) {
    console.error(`FAIL locale mismatch links: ${p}`);
    failed++;
  }
  const proseCount = countProseLinks(html, visibility);
  if (proseCount > 1) {
    console.error(`FAIL duplicate visibility link in prose (${proseCount}x): ${p}`);
    failed++;
  }
  const anchors = extractAnchors(html).filter((a) => a.href === visibility);
  console.log(`OK ${p} → ${visibility} (${anchors.map((a) => a.text).join(" | ") || "existing prose"})`);
}

for (const { path, locale, mustInclude } of EXTRA_ARTICLE_CHECKS) {
  const row = getContentByPath(path, locale);
  const { html } = prepareArticleBodyHtml(row.content, locale, path);
  for (const href of mustInclude) {
    if (!html.includes(`href="${href}"`)) {
      console.error(`FAIL ${path} missing ${href}`);
      failed++;
    } else {
      console.log(`OK ${path} includes ${href}`);
    }
  }
}

for (const [vis, speed] of TOOL_PATHS) {
  if (!allPaths.has(vis) || !allPaths.has(speed)) {
    console.error(`FAIL routable index missing tool path: ${vis} or ${speed}`);
    failed++;
  } else {
    console.log(`OK routable tools: ${vis} + ${speed}`);
  }
}

const httpBase = process.argv[2];
if (httpBase) {
  const targets = new Set([
    ...CLUSTER_WAVE1_PATHS,
    ...EXTRA_ARTICLE_CHECKS.map((r) => r.path),
    ...TOOL_PATHS.flatMap(([a, b]) => [a, b]),
    "/",
    "/en/",
  ]);
  for (const path of targets) {
    const url = `${httpBase.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
    const res = await fetch(url, { redirect: "follow" });
    if (res.status !== 200) {
      console.error(`FAIL HTTP ${res.status}: ${url}`);
      failed++;
    } else {
      console.log(`OK HTTP 200: ${path}`);
    }
  }
}

console.log(failed ? `\n${failed} failure(s)` : "\nAll wave1 link checks passed.");
process.exit(failed ? 1 : 0);