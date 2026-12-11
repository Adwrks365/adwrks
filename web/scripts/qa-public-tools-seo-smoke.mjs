/**
 * Smoke SEO fields for 20 public tool URLs (local server).
 * Usage: BASE=http://127.0.0.1:3000 node scripts/qa-public-tools-seo-smoke.mjs
 */
const BASE = process.env.BASE ?? "http://127.0.0.1:3000";
const isLoopback = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/i.test(BASE);

const paths = [
  "/כלי-בדיקה/",
  "/בדיקת-אתר/",
  "/כלי-בדיקה/בדיקת-מהירות-אתר/",
  "/כלי-בדיקה/מחשבון-roi/",
  "/כלי-בדיקה/מחשבון-עלות-בניית-אתר/",
  "/כלי-בדיקה/מחשבון-roas/",
  "/כלי-בדיקה/מחשבון-עלות-ליד/",
  "/כלי-בדיקה/מחשבון-תקציב-פרסום/",
  "/כלי-בדיקה/בדיקת-תגי-מדידה/",
  "/כלי-בדיקה/בדיקת-מוכנות-לקבלת-פניות/",
  "/en/tools/",
  "/en/website-check/",
  "/en/tools/website-speed-test/",
  "/en/tools/roi-calculator/",
  "/en/tools/website-cost-calculator/",
  "/en/tools/roas-calculator/",
  "/en/tools/cpl-calculator/",
  "/en/tools/advertising-budget-calculator/",
  "/en/tools/tracking-tag-checker/",
  "/en/tools/lead-readiness-checker/",
];

function pick(html, re) {
  const m = html.match(re);
  return m ? m[1].trim() : "";
}

let failed = 0;
for (const path of paths) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, { headers: { "User-Agent": "qa-public-tools-seo" } });
  const html = await res.text();
  const title = pick(html, /<title>([^<]*)<\/title>/i);
  const robots = pick(html, /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
  const canonical = pick(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
  const h1 = pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i).replace(/<[^>]+>/g, "");
  const jsonLd = (html.match(/application\/ld\+json/gi) || []).length;
  const badTitle = title.includes("…");
  const robotsBlocked = !isLoopback && robots.includes("noindex");
  if (res.status !== 200 || !title || robotsBlocked || !canonical || !h1 || jsonLd < 1 || badTitle) {
    failed++;
    console.error("FAIL", path, { status: res.status, title, robots, canonical: !!canonical, h1: !!h1, jsonLd, badTitle });
  } else {
    console.log("OK", path, title.slice(0, 70));
  }
}

const focusUrl = `${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/?focus=seo`;
const focusRes = await fetch(focusUrl);
const focusHtml = await focusRes.text();
const focusH1 = pick(focusHtml, /<h1[^>]*>([\s\S]*?)<\/h1>/i).replace(/<[^>]+>/g, "");
if (!focusH1.includes("בדיקת SEO")) {
  failed++;
  console.error("FAIL focus=seo H1", focusH1);
} else {
  console.log("OK focus=seo H1", focusH1);
}

const sample = await fetch(`${BASE}/site-check-sample/`);
const sampleRobots = sample.headers.get("x-robots-tag") ?? "";
const sampleMeta = pick(await sample.text(), /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
if (!sampleRobots.includes("noindex") || !sampleMeta.includes("noindex")) {
  failed++;
  console.error("FAIL site-check-sample robots", sampleRobots, sampleMeta);
} else {
  console.log("OK site-check-sample noindex");
}

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nAll public-tools SEO smoke checks passed.");