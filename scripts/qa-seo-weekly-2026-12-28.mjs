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
    alsoExpectSprintIds: ["wb-calc-map-he", "wb-commercial-deep-he"],
    expectBodyIncludes: ["#online-store", "לאן להמשיך לפי מה שאתם בונים"],
    forbidBodyIncludes: ["Query×Page", "השערה", "מיפוי חיפושים נפוצים"],
  },
  {
    path: "/מחיר-קידום-אתרים/",
    sprintId: "seo-price-service-map-he",
    expectSnippet: "מדריך מחיר מול שירות קידום",
    alsoExpectSprintIds: ["seo-price-deep-he"],
    expectBodyIncludes: ["/seo/", "/מחירון-שיווק-דיגיטלי/", "מחיר קידום אתרים — בקצרה"],
    forbidBodyIncludes: ["Query×Page"],
  },
  {
    path: "/סוכנות-שיווק-דיגיטלי/",
    sprintId: "agency-guide-primary-he",
    expectSnippet: "מחפשים סוכנות",
    alsoExpectSprintIds: ["agency-commercial-deep-he"],
    expectBodyIncludes: ["/שירותי-שיווק-דיגיטלי/", "בוחרים סוכנות שיווק דיגיטלי"],
    forbidBodyIncludes: ["ייעוץ לבניית אתר", "Query×Page"],
  },
  {
    path: "/כמה-עולה-פרסום-בגוגל/",
    sprintId: "gads-cost-vs-mgmt-he",
    expectSnippet: "עלות מדיה מול ניהול קמפיין",
    alsoExpectSprintIds: ["gads-commercial-deep-he"],
    expectBodyIncludes: ["/google-ads/", "עלות הקליק מול תכנון תקציב"],
    forbidBodyIncludes: ["Query×Page"],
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
  {
    path: "/כמה-עולה-להקים-חנות-אינטרנטית-ב-2027/",
    expectSnippet: "בקצרה",
    expectBodyIncludes: ["adwrks-article-faq-block", "/website-building/", MARKER],
  },
  {
    path: "/קידום-אורגני-ובמנועי-חיפוש-ai-2027/",
    expectSnippet: "בקצרה",
    expectBodyIncludes: ["/seo/", "adwrks-article-faq-block", MARKER],
  },
  {
    path: "/תקציב-פרסום-בגוגל-לעסקים/",
    expectSnippet: "בקצרה",
    expectBodyIncludes: ["/google-ads/", "adwrks-article-faq-block", MARKER],
  },
  {
    path: "/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/",
    sprintId: "wp-store-commercial-he",
    expectSnippet: "מחיר אתר מכירות",
  },
  {
    path: "/שיווק-דיגיטלי-לעסקים/",
    sprintId: "dm-agency-path-he",
    expectSnippet: "מחפשים סוכנות שיווק דיגיטלי",
  },
  {
    path: "/קידום-אתרים-בגוגל/",
    expectBodyIncludes: ["adwrks-seo-weekly-2026-12-28-link"],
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
  for (const bad of ["Query×Page", "השערת מיפוי", "מיפוי חיפושים נפוצים"]) {
    if (html.includes(bad)) issues.push(`forbidden internal: ${bad}`);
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