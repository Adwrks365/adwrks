/**
 * QA for SEO weekly sprint 2026-12-10.
 * Usage: QA_BASE=https://adwrks.co.il node scripts/qa-seo-weekly-2026-12-10.mjs
 */
import fs from "node:fs";

const BASE = process.env.QA_BASE || "http://localhost:3000";
const OUT = "migration-audit/seo-weekly-2026-12-10-qa.json";

const PAGES = [
  {
    path: "/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/",
    expectMarker: "adwrks-seo-weekly-2026-12-10",
    sprintId: "wb-price-map-he",
    expectSnippet: "רוצים לחשב מחיר",
    expectTitleUnchanged: "כמה עולה לבנות אתר אינטרנט ולתחזק אותו | מחירון 2026",
  },
  {
    path: "/כמה-עולה-לבנות-אתר-מחירון-מחשבון/",
    expectMarker: "adwrks-seo-weekly-2026-12-10",
    sprintId: "wb-calc-map-he",
    expectSnippet: "מחשבון מול מחירון",
  },
  {
    path: "/שיווק-דיגיטלי-לעסקים/",
    expectMarker: "adwrks-seo-weekly-2026-12-10",
    sprintId: "dm-guide-map-he",
    expectSnippet: "רוצים ליישם את המדריך",
  },
  {
    path: "/google-ads/",
    expectTitle: "פרסום בגוגל לעסקים | ניהול קמפיינים ⋆ Adwrks 365",
    expectBodyIncludes: ["ניהול קמפיינים בגוגל לעסקים"],
  },
  {
    path: "/שירותי-שיווק-דיגיטלי/",
    expectBodyIncludes: ["/שיווק-דיגיטלי-לעסקים/", "/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/"],
  },
  {
    path: "/בדיקת-מהירות-אתר/",
    expectBodyIncludes: ["data-adwrks-pagespeed-insights", "שיפור-מהירות-אתר-2026-pagespeed"],
    alsoFetchToolPath: "/כלי-בדיקה/בדיקת-מהירות-אתר/",
    toolExpectBodyIncludes: ["מה עושים אם הציון נמוך", "ציון נמוך לא אומר"],
  },
];

function pickMeta(html, name) {
  const re = new RegExp(`<meta[^>]+name="${name}"[^>]+content="([^"]*)"`, "i");
  const alt = new RegExp(`<meta[^>]+content="([^"]*)"[^>]+name="${name}"`, "i");
  return html.match(re)?.[1] ?? html.match(alt)?.[1] ?? "";
}

function pickCanonical(html) {
  return html.match(/rel="canonical" href="([^"]+)"/i)?.[1] ?? "";
}

async function check(page) {
  const url = `${BASE}${page.path}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "AdwrksSeoWeekly20261210QA/1.0" },
    redirect: "follow",
  });
  const html = await res.text();
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "";
  const issues = [];

  if (res.status !== 200) issues.push(`status ${res.status}`);
  if (page.expectTitle && title !== page.expectTitle) {
    issues.push(`title mismatch: ${title}`);
  }
  if (page.expectTitleUnchanged && !title.includes(page.expectTitleUnchanged.split("|")[0].trim())) {
    issues.push(`title changed unexpectedly: ${title}`);
  }
  for (const s of page.expectBodyIncludes ?? []) {
    if (!html.includes(s)) issues.push(`missing body: ${s}`);
  }
  if (page.expectMarker && !html.includes(page.expectMarker)) {
    issues.push(`missing marker ${page.expectMarker}`);
  }
  if (page.expectSnippet && !html.includes(page.expectSnippet)) {
    issues.push(`missing snippet ${page.expectSnippet}`);
  }
  if (page.sprintId) {
    const sprintCount = (html.match(new RegExp(`data-adwrks-sprint="${page.sprintId}"`, "g")) || []).length;
    if (sprintCount !== 1) issues.push(`sprint block count ${sprintCount} (expected 1)`);
  }
  if (!html.includes('rel="alternate"') && page.path.startsWith("/")) {
    issues.push("missing hreflang alternates");
  }
  if (page.alsoFetchToolPath) {
    const toolRes = await fetch(`${BASE}${page.alsoFetchToolPath}`, {
      headers: { "User-Agent": "AdwrksSeoWeekly20261210QA/1.0" },
      redirect: "follow",
    });
    const toolHtml = await toolRes.text();
    if (toolRes.status !== 200) issues.push(`tool hub status ${toolRes.status}`);
    for (const s of page.toolExpectBodyIncludes ?? []) {
      if (!toolHtml.includes(s)) issues.push(`missing tool hub body: ${s}`);
    }
    if (toolHtml.includes("tool behavior here is unchanged") || toolHtml.includes("the tool itself is unchanged")) {
      issues.push("dev copy leaked in tool hub HTML");
    }
  }
  if (html.includes("tool behavior here is unchanged") || html.includes("the tool itself is unchanged")) {
    issues.push("dev copy leaked in HTML");
  }

  return {
    path: page.path,
    url,
    status: res.status,
    title,
    canonical: pickCanonical(html),
    metaDescription: pickMeta(html, "description").slice(0, 120),
    ok: issues.length === 0,
    issues,
  };
}

const results = [];
for (const p of PAGES) results.push(await check(p));
const summary = {
  at: new Date().toISOString(),
  base: BASE,
  pass: results.filter((r) => r.ok).length,
  total: results.length,
  results,
};
fs.mkdirSync("migration-audit", { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));
process.exit(summary.pass === summary.total ? 0 : 1);