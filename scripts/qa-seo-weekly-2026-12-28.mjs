/**
 * QA for SEO weekly sprint 2026-12-28.
 * Usage: QA_BASE=http://localhost:3000 node scripts/qa-seo-weekly-2026-12-28.mjs
 */
import fs from "node:fs";

const BASE = process.env.QA_BASE || "http://localhost:3000";
const OUT = "migration-audit/seo-weekly-2026-12-28-qa.json";
const MARKER = "adwrks-seo-weekly-2026-12-28";

const PAGES = [
  {
    path: "/כמה-עולה-לבנות-אתר-מחירון-מחשבון/",
    sprintId: "wb-store-price-intent-he",
    expectSnippet: "מחיר חנות אינטרנטית או אתר מכירות",
    alsoExpectSprintIds: ["wb-calc-map-he"],
    expectBodyIncludes: ["#online-store"],
  },
  {
    path: "/מחיר-קידום-אתרים/",
    sprintId: "seo-price-service-map-he",
    expectSnippet: "מדריך מחיר מול שירות קידום",
    expectBodyIncludes: ["/seo/", "/מחירון-שיווק-דיגיטלי/"],
  },
  {
    path: "/סוכנות-שיווק-דיגיטלי/",
    sprintId: "agency-guide-primary-he",
    expectSnippet: "מחפשים סוכנות",
    expectBodyIncludes: ["/שירותי-שיווק-דיגיטלי/"],
    forbidBodyIncludes: ["ייעוץ לבניית אתר"],
  },
  {
    path: "/כמה-עולה-פרסום-בגוגל/",
    sprintId: "gads-cost-vs-mgmt-he",
    expectSnippet: "עלות מדיה מול ניהול קמפיין",
    expectBodyIncludes: ["/google-ads/"],
  },
  {
    path: "/google-ads/",
    expectTitle: "פרסום בגוגל לעסקים | ניהול קמפיינים ⋆ Adwrks 365",
    forbidBodyIncludes: ["מובילים לאותו עמוד"],
  },
  {
    path: "/",
    expectTitleUnchanged: "סוכנות שיווק דיגיטלי ⋆ Adwrks 365",
  },
  {
    path: "/website-building/",
    expectBodyIncludes: ["id=\"online-store\""],
  },
];

async function check(page) {
  const url = `${BASE}${page.path}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "AdwrksSeoWeekly20261228QA/1.0" },
    redirect: "follow",
  });
  const html = await res.text();
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "";
  const issues = [];

  if (res.status !== 200) issues.push(`status ${res.status}`);
  if (page.expectTitle && title !== page.expectTitle) issues.push(`title: ${title}`);
  if (page.expectTitleUnchanged) {
    const needle = page.expectTitleUnchanged.split("⋆")[0].trim();
    if (!title.includes(needle)) issues.push(`title changed: ${title}`);
  }
  if (!html.includes(MARKER) && page.sprintId) issues.push(`missing marker ${MARKER}`);
  for (const s of page.expectBodyIncludes ?? []) {
    if (!html.includes(s)) issues.push(`missing: ${s}`);
  }
  if (page.expectSnippet && !html.includes(page.expectSnippet)) {
    issues.push("missing snippet");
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
  if (!html.includes('rel="alternate"')) issues.push("missing hreflang");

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