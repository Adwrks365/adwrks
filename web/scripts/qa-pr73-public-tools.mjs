/**
 * PR #73 public tools QA (initial HTML + RSC payload markers) — no paid APIs.
 * Usage: QA_BASE_URL=http://127.0.0.1:3458 node scripts/qa-pr73-public-tools.mjs
 */
import { assertQaBaseReachable } from "./qa-fetch-guard.mjs";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3458";
await assertQaBaseReachable(BASE);

const TOOL_PAGES = [
  { name: "hub-he", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/", lang: "he", pair: "/en/tools/" },
  { name: "hub-en", path: "/en/tools/", lang: "en", pair: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/" },
  {
    name: "speed-he",
    path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%9E%D7%94%D7%99%D7%A8%D7%95%D7%AA-%D7%90%D7%AA%D7%A8/",
    lang: "he",
    pair: "/en/tools/website-speed-test/",
  },
  { name: "speed-en", path: "/en/tools/website-speed-test/", lang: "en", pair: null },
  {
    name: "roi-he",
    path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-roi/",
    lang: "he",
    pair: "/en/tools/roi-calculator/",
  },
  { name: "roi-en", path: "/en/tools/roi-calculator/", lang: "en", pair: null },
  {
    name: "website-cost-he",
    path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-%D7%A2%D7%9C%D7%95%D7%AA-%D7%91%D7%A0%D7%99%D7%99%D7%AA-%D7%90%D7%AA%D7%A8/",
    lang: "he",
    pair: "/en/tools/website-cost-calculator/",
  },
  { name: "website-cost-en", path: "/en/tools/website-cost-calculator/", lang: "en", pair: null },
  {
    name: "roas-he",
    path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-roas/",
    lang: "he",
    pair: "/en/tools/roas-calculator/",
  },
  { name: "roas-en", path: "/en/tools/roas-calculator/", lang: "en", pair: null },
  {
    name: "cpl-he",
    path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-%D7%A2%D7%9C%D7%95%D7%AA-%D7%9C%D7%99%D7%93/",
    lang: "he",
    pair: "/en/tools/cpl-calculator/",
  },
  { name: "cpl-en", path: "/en/tools/cpl-calculator/", lang: "en", pair: null },
  {
    name: "budget-he",
    path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-%D7%AA%D7%A7%D7%A6%D7%99%D7%91-%D7%A4%D7%A8%D7%A1%D7%95%D7%9D/",
    lang: "he",
    pair: "/en/tools/advertising-budget-calculator/",
  },
  { name: "budget-en", path: "/en/tools/advertising-budget-calculator/", lang: "en", pair: null },
  {
    name: "tags-he",
    path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%AA%D7%92%D7%99-%D7%9E%D7%93%D7%99%D7%93%D7%94/",
    lang: "he",
    pair: "/en/tools/tracking-tag-checker/",
  },
  { name: "tags-en", path: "/en/tools/tracking-tag-checker/", lang: "en", pair: null },
  {
    name: "leads-he",
    path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%9E%D7%95%D7%9B%D7%A0%D7%95%D7%AA-%D7%9C%D7%A7%D7%91%D7%9C%D7%AA-%D7%A4%D7%A0%D7%99%D7%95%D7%AA/",
    lang: "he",
    pair: "/en/tools/lead-readiness-checker/",
  },
  { name: "leads-en", path: "/en/tools/lead-readiness-checker/", lang: "en", pair: null },
];

const SITE_CHECK = ["/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/", "/en/website-check/"];

function extract(html, re) {
  const m = html.match(re);
  return m ? m[1] : null;
}

function countH1(html) {
  return (html.match(/<h1\b/gi) || []).length;
}

async function checkPage(spec) {
  const url = `${BASE}${spec.path}`;
  const res = await fetch(url, { redirect: "follow" });
  const html = await res.text();
  const failures = [];
  if (res.status !== 200) failures.push(`status ${res.status}`);
  const h1 = countH1(html);
  if (h1 !== 1) failures.push(`h1 count ${h1}`);
  if (!html.includes("<title>")) failures.push("missing title");
  const canonical = extract(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  if (!canonical) failures.push("missing canonical");
  const hreflangHe = /hreflang\s*=\s*["']he(-IL)?["']/i.test(html);
  const hreflangEn = /hreflang\s*=\s*["']en["']/i.test(html);
  if (!hreflangHe || !hreflangEn) failures.push("missing hreflang he/en");
  if (spec.lang === "he" && !/dir=["']rtl["']/i.test(html)) failures.push("expected rtl");
  if (spec.lang === "en" && !/dir=["']ltr["']/i.test(html)) failures.push("expected ltr");
  if (spec.name === "roi-he" || spec.name === "roi-en") {
    if (!html.includes("roi-calculator-root")) failures.push("roi component missing");
  }
  if (spec.name.includes("roas") && !html.includes("pro-calc")) failures.push("roas calc missing");
  if (spec.name.includes("cpl") && !html.includes("pro-calc")) failures.push("cpl calc missing");
  if (spec.name.includes("budget") && !html.includes("pro-calc")) failures.push("budget calc missing");
  if (spec.name.includes("website-cost") && !html.includes("pro-calc-site-types")) {
    failures.push("website cost calc missing");
  }
  if (spec.name.includes("speed") && !html.includes("pagespeed-insights-root")) failures.push("pagespeed component missing");
  if ((spec.name.includes("tags") || spec.name.includes("leads")) && !html.includes("wave2-scan-tool")) {
    failures.push("wave2 scan tool missing");
  }
  if (
    spec.name.includes("hub") &&
    !html.includes("tools-hub-catalog-grid") &&
    !html.includes("tools-hub-product-card")
  ) {
    failures.push("hub catalog missing");
  }
  if (spec.name.includes("hub")) {
    const productCards = (html.match(/tools-hub-product-card/g) || []).length;
    if (productCards < 9) failures.push(`hub product cards ${productCards}`);
  }
  return { name: spec.name, ok: failures.length === 0, failures, url };
}

async function main() {
  const results = [];
  for (const p of TOOL_PAGES) results.push(await checkPage(p));
  for (const path of SITE_CHECK) {
    const res = await fetch(`${BASE}${path}`, { redirect: "follow" });
    results.push({
      name: path,
      ok: res.status === 200,
      failures: res.status === 200 ? [] : [`status ${res.status}`],
      url: `${BASE}${path}`,
    });
  }
  const bad = results.filter((r) => !r.ok);
  for (const r of results) {
    console.log(r.ok ? "OK" : "FAIL", r.name, r.failures.join("; ") || "");
  }
  if (bad.length) {
    process.exit(1);
  }
  console.log("PR73_TOOLS_SEO_OK", results.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});