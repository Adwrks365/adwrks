/**
 * PR #81 final verification (production next start).
 * Usage: BASE=http://127.0.0.1:3477 node scripts/qa-pr81-final-verification.mjs
 */
const BASE = process.env.BASE ?? "http://127.0.0.1:3477";
const isLoopback = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/i.test(BASE);

const PUBLIC_20 = [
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

function parseJsonLd(html) {
  const blocks = [];
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    try {
      blocks.push(JSON.parse(m[1]));
    } catch {
      blocks.push(null);
    }
  }
  return blocks.filter(Boolean);
}

let failed = 0;
const log = (ok, msg, detail) => {
  if (ok) console.log("OK", msg, detail ?? "");
  else {
    failed++;
    console.error("FAIL", msg, detail ?? "");
  }
};

for (const path of PUBLIC_20) {
  const res = await fetch(`${BASE}${path}`, { headers: { "User-Agent": "qa-pr81-final" } });
  const html = await res.text();
  const canonical = pick(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
  const altEn = pick(html, /<link[^>]+rel=["']alternate["'][^>]+hreflang=["']en["'][^>]+href=["']([^"']*)["']/i);
  const altHe = pick(html, /<link[^>]+rel=["']alternate["'][^>]+hreflang=["']he["'][^>]+href=["']([^"']*)["']/i);
  const robots = pick(html, /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
  if (res.status !== 200) log(false, path, { status: res.status });
  else if (canonical.includes("site-check-he")) log(false, `${path} canonical internal`, canonical);
  else if (!canonical) log(false, `${path} missing canonical`);
  else log(true, path, canonical.slice(0, 60));
}

const focusUrl = `${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/?focus=seo`;
const focusRes = await fetch(focusUrl);
const focusHtml = await focusRes.text();
const focusH1 = pick(focusHtml, /<h1[^>]*>([\s\S]*?)<\/h1>/i).replace(/<[^>]+>/g, "");
const focusCanon = pick(focusHtml, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
log(focusRes.status === 200, "focus=seo status", focusRes.status);
log(focusH1.includes("בדיקת SEO"), "focus=seo H1", focusH1);
log(!focusCanon.includes("focus=seo"), "focus=seo canonical no query", focusCanon);
log(!focusCanon.includes("site-check-he"), "focus=seo canonical public", focusCanon);

const plainHe = await fetch(`${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`);
log(plainHe.status === 200, "plain /בדיקת-אתר/", plainHe.status);
const enSc = await fetch(`${BASE}/en/website-check/`);
log(enSc.status === 200, "en website-check", enSc.status);

const internal = await fetch(`${BASE}/he/site-check-he/`, { redirect: "manual" });
log(internal.status === 307 || internal.status === 308 || internal.status === 404 || internal.status === 200, "direct internal path status", internal.status);
const internalCanon = pick(await internal.text().catch(() => ""), /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
if (internalCanon && internalCanon.includes("site-check-he")) log(false, "internal path canonical points to itself", internalCanon);

const hub = await fetch(`${BASE}/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/`);
const hubLd = parseJsonLd(await hub.text());
const graphs = hubLd.flatMap((b) => (b["@graph"] ? b["@graph"] : [b]));
const itemList = graphs.find((n) => n["@type"] === "ItemList");
log(Boolean(itemList), "hub ItemList present");
if (itemList) log((itemList.itemListElement?.length ?? 0) === 9, "hub ItemList count", itemList.itemListElement?.length);

const sample = await fetch(`${BASE}/site-check-sample/`);
log((sample.headers.get("x-robots-tag") ?? "").includes("noindex"), "sample X-Robots-Tag");

const sitemapHe = await (await fetch(`${BASE}/sitemap-he.xml`)).text();
log(!sitemapHe.includes("site-check-he"), "sitemap-he no internal path");
log(sitemapHe.includes("%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8") || sitemapHe.includes("בדיקת-אתר"), "sitemap-he site check public");
let smCount = (sitemapHe.match(/<loc>/g) || []).length;
const toolPathsInSm = PUBLIC_20.filter((p) => !p.startsWith("/en")).filter((p) => {
  const enc = encodeURI(p.replace(/^\//, ""));
  return sitemapHe.includes(enc) || sitemapHe.includes(p);
});
log(toolPathsInSm.length >= 9, "sitemap-he Hebrew tool paths", toolPathsInSm.length);

const nf = await fetch(`${BASE}/כלי-בדיקה/לא-קיים-xyz/`);
log(nf.status === 404, "fast 404 junk path", nf.status);

if (failed) {
  console.error(`\n${failed} failure(s)`);
  process.exit(1);
}
console.log("\nPR81 final verification passed.");