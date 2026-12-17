/**
 * QA for SEO weekly sprint 2026-12-17.
 * Usage: QA_BASE=http://localhost:3000 node scripts/qa-seo-weekly-2026-12-17.mjs
 */
import fs from "node:fs";

const BASE = process.env.QA_BASE || "http://localhost:3000";
const OUT = "migration-audit/seo-weekly-2026-12-17-qa.json";

const PAGES = [
  {
    path: "/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/",
    expectMarker: "adwrks-seo-weekly-2026-12-17",
    sprintId: "wb-store-map-he",
    expectSnippet: "קטלוג מוצרים או חנות",
    expectTitleUnchanged: "כמה עולה לבנות אתר אינטרנט ולתחזק אותו | מחירון 2026",
    alsoExpectSprintIds: ["wb-price-map-he", "wb-store-map-he"],
    forbidBodyIncludes: ["שאילתות כמו", "wb-calc-store-he"],
  },
  {
    path: "/כמה-עולה-לבנות-אתר-מחירון-מחשבון/",
    expectMarker: "adwrks-seo-weekly-2026-12-10",
    sprintId: "wb-calc-map-he",
    expectSnippet: "הצעת מחיר נפרדת",
    expectBodyIncludes: ["#online-store"],
  },
  {
    path: "/website-building/",
    expectBodyIncludes: ["id=\"online-store\"", "בניית חנות אינטרנטית לעסקים"],
    alsoFetchEn: "/en/website-building/",
    enExpectBodyIncludes: ["id=\"online-store\"", "E-commerce Website Development for Businesses"],
    expectTitleUnchanged: "בניית אתרים לעסקים ⋆ Adwrks 365",
  },
  {
    path: "/google-ads/",
    expectTitle: "פרסום בגוגל לעסקים | ניהול קמפיינים ⋆ Adwrks 365",
    expectBodyIncludes: ["מדידת המרות, התאמת מודעות"],
    forbidBodyIncludes: ["מובילים לאותו עמוד"],
  },
  {
    path: "/שירותי-שיווק-דיגיטלי/",
    expectBodyIncludes: ["/כמה-עולה-לבנות-אתר-מחירון-מחשבון/"],
  },
  {
    path: "/",
    expectTitleUnchanged: "סוכנות שיווק דיגיטלי ⋆ Adwrks 365",
  },
  {
    path: "/seo/",
    expectTitleUnchanged: "חברת קידום אתרים | שירותי SEO אורגני",
  },
];

async function check(page) {
  const url = `${BASE}${page.path}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "AdwrksSeoWeekly20261217QA/1.0" },
    redirect: "follow",
  });
  const html = await res.text();
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "";
  const issues = [];

  if (res.status !== 200) issues.push(`status ${res.status}`);
  if (page.expectTitle && title !== page.expectTitle) issues.push(`title: ${title}`);
  if (page.expectTitleUnchanged) {
    const needle = page.expectTitleUnchanged.split("|")[0].trim();
    if (!title.includes(needle)) issues.push(`title changed: ${title}`);
  }
  for (const s of page.expectBodyIncludes ?? []) {
    if (!html.includes(s)) issues.push(`missing: ${s}`);
  }
  if (page.expectMarker && !html.includes(page.expectMarker)) {
    issues.push(`missing marker ${page.expectMarker}`);
  }
  if (page.expectSnippet && !html.includes(page.expectSnippet)) {
    issues.push(`missing snippet`);
  }
  if (page.sprintId) {
    const n = (html.match(new RegExp(`data-adwrks-sprint="${page.sprintId}"`, "g")) || []).length;
    if (n !== 1) issues.push(`sprint count ${n}`);
  }
  for (const id of page.alsoExpectSprintIds ?? []) {
    const n = (html.match(new RegExp(`data-adwrks-sprint="${id}"`, "g")) || []).length;
    if (n !== 1) issues.push(`sprint ${id} count ${n}`);
  }
  for (const s of page.forbidBodyIncludes ?? []) {
    if (html.includes(s)) issues.push(`forbidden: ${s}`);
  }
  if (!html.includes('rel="alternate"') && page.path.startsWith("/")) {
    issues.push("missing hreflang");
  }
  if (page.alsoFetchEn) {
    const enRes = await fetch(`${BASE}${page.alsoFetchEn}`, {
      headers: { "User-Agent": "AdwrksSeoWeekly20261217QA/1.0" },
      redirect: "follow",
    });
    const enHtml = await enRes.text();
    if (enRes.status !== 200) issues.push(`en status ${enRes.status}`);
    for (const s of page.enExpectBodyIncludes ?? []) {
      if (!enHtml.includes(s)) issues.push(`en missing: ${s}`);
    }
  }

  return { path: page.path, status: res.status, title, ok: issues.length === 0, issues };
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