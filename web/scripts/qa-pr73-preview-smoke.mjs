/**
 * PR #73 HTTP smoke — status codes + sitemap locs. Requires local prod server.
 * QA_BASE_URL=http://127.0.0.1:3458 (Vercel Deployment Protection breaks unauthenticated fetch).
 */
import { assertQaBaseReachable } from "./qa-fetch-guard.mjs";

const BASE = process.env.QA_BASE_URL;
if (!BASE) {
  console.error("QA_BASE_URL required");
  process.exit(2);
}
await assertQaBaseReachable(BASE);

const PATHS = [
  { name: "home-he", path: "/" },
  { name: "home-en", path: "/en/" },
  { name: "services-he", path: "/שירותי-שיווק-דיגיטלי/" },
  { name: "services-en", path: "/en/digital-marketing-services/" },
  { name: "blog-he", path: "/blog/" },
  { name: "pricing-en", path: "/en/digital-marketing-pricing/" },
  { name: "contact-he", path: "/contact-us/" },
  { name: "site-check-he", path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/" },
  { name: "site-check-seo", path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/?focus=seo" },
  { name: "tools-hub-he", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/" }, // /כלי-בדיקה/
  { name: "tools-hub-en", path: "/en/tools/" },
  { name: "speed-he", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%94%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%9E%D7%94%D7%99%D7%A8%D7%95%D7%AA-%D7%90%D7%AA%D7%A8/".replace("/בהיקה/", "/בדיקה/") },
  { name: "sitemap", path: "/sitemap.xml" },
  { name: "robots", path: "/robots.txt" },
  { name: "not-found", path: "/this-route-does-not-exist-qa-404/", expect: 404 },
];

// fix typo path
PATHS[11] = {
  name: "speed-he",
  path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%9E%D7%94%D7%99%D7%A8%D7%95%D7%AA-%D7%90%D7%AA%D7%A8/",
};

const ARTICLE = [
  { name: "article-speed-he", path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%9E%D7%94%D7%99%D7%A8%D7%95%D7%AA-%D7%90%D7%AA%D7%A8/" },
  { name: "article-roi-he", path: "/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-roi-%D7%9E%D7%A2%D7%95%D7%93%D7%9B%D7%9F-2026/" },
];

async function check({ name, path, expect = 200 }) {
  const res = await fetch(`${BASE}${path}`, { redirect: "follow" });
  const ok = res.status === expect;
  if (!ok) console.error("FAIL", name, res.status, "expected", expect, path);
  else console.log("OK", name, res.status);
  return ok;
}

let allOk = true;
for (const p of [...PATHS, ...ARTICLE]) {
  if (!(await check(p))) allOk = false;
}

// sitemap contains tool paths
const sm = await fetch(`${BASE}/sitemap-he.xml`);
const smText = await sm.text();
if (!smText.includes("<?xml") || !smText.includes("<urlset")) {
  console.error("FAIL sitemap-not-xml", sm.status);
  allOk = false;
} else {
  const needs = ["כלי-בדיקה", "/en/tools/"];
  for (const frag of needs) {
    if (!smText.includes(frag)) {
      console.error("FAIL sitemap-missing", frag);
      allOk = false;
    } else {
      console.log("OK sitemap contains", frag);
    }
  }
}

if (!allOk) process.exit(1);
console.log("PR73_PREVIEW_SMOKE_OK");