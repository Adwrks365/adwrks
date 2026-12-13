#!/usr/bin/env node
/**
 * PR #90 final verification — pagination, redirects, internal links.
 * Run: node web/scripts/seo-final-verify-pr90.mjs [--base=http://localhost:3457]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(__dirname, "..");
const GOOGLEBOT =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

function parseArgs() {
  let base = "http://localhost:3457";
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--base=")) base = arg.slice(7).replace(/\/$/, "");
  }
  return { base };
}

async function fetchChain(url) {
  const hops = [];
  let current = url;
  for (let i = 0; i < 5; i++) {
    const res = await fetch(current, {
      headers: { "User-Agent": GOOGLEBOT },
      redirect: "manual",
    });
    const location = res.headers.get("location");
    hops.push({ url: current, status: res.status, location });
    if (res.status < 300 || res.status >= 400 || !location) break;
    current = new URL(location, current).href;
  }
  return hops;
}

function canonFromHtml(html) {
  const m = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i);
  return m?.[1] ?? null;
}

function normalizeUrlKey(href) {
  try {
    const u = new URL(href);
    return u.origin + decodeURI(u.pathname);
  } catch {
    return href;
  }
}

const { base } = parseArgs();
const results = { pass: true, checks: [] };

function record(name, ok, detail) {
  results.checks.push({ name, ok, detail });
  if (!ok) results.pass = false;
  console.log(ok ? "PASS" : "FAIL", name, detail ?? "");
}

// 1) EN page 7 → 404 not 500
const page7Hops = await fetchChain(`${base}/en/digital-marketing/page/7/`);
const last = page7Hops.at(-1);
record(
  "en-dm-page-7-status",
  last?.status === 404,
  `hops=${JSON.stringify(page7Hops.map((h) => h.status))}`,
);

// 2) Page 6 last valid — count from loader logic via dynamic import not available in mjs easily; use fixed expectation
record(
  "en-dm-page-6-200",
  (await fetch(`${base}/en/digital-marketing/page/6/`, { headers: { "User-Agent": GOOGLEBOT } })).status === 200,
  "",
);

// 3) Page 6 no link to page 7
const p6Html = await (
  await fetch(`${base}/en/digital-marketing/page/6/`, {
    headers: { "User-Agent": GOOGLEBOT },
  })
).text();
const linksTo7 = [...p6Html.matchAll(/href=["']([^"']*page\/7[^"']*)["']/gi)].map((m) => m[1]);
record("en-dm-page-6-no-next-7", linksTo7.length === 0, linksTo7.join(", ") || "none");

// 4) Routable index
const index = JSON.parse(
  fs.readFileSync(path.join(WEB, "src/generated/routable-path-index.json"), "utf8"),
);
record(
  "routable-index-no-en-page-7",
  !index.paths.includes("/en/digital-marketing/page/7/"),
  `count=${index.paths.length}`,
);

// 5) Sitemap urls.json
const enUrls = JSON.parse(
  fs.readFileSync(path.join(WEB, "src/data/content-en/urls.json"), "utf8"),
);
const sitemapPage7 = enUrls.sitemapUrls.filter((u) => u.includes("digital-marketing/page/7"));
record("sitemap-en-no-page-7", sitemapPage7.length === 0, sitemapPage7[0] ?? "absent");

// 6) Canonical pages 1-6
for (let p = 1; p <= 6; p++) {
  const path = p === 1 ? "/en/digital-marketing/" : `/en/digital-marketing/page/${p}/`;
  const res = await fetch(`${base}${path}`, { headers: { "User-Agent": GOOGLEBOT } });
  const html = await res.text();
  const canon = canonFromHtml(html);
  const expected = `https://adwrks.co.il${path}`;
  record(`canonical-en-dm-p${p}`, canon === expected, canon ?? "missing");
}

// 7) HE page 7 still valid (56 listed posts → 7 pages)
const heP7 = await fetch(`${base}/digital-marketing/page/7/`, {
  headers: { "User-Agent": GOOGLEBOT },
});
record("he-dm-page-7-200", heP7.status === 200, String(heP7.status));

// 8) Redirects 308 → 200 single hop
const redirectCases = [
  { path: "/pricing-digital-marketing/", finalPath: "/מחירון-שיווק-דיגיטלי/" },
  { path: "/en/pricing-digital-marketing/", finalPath: "/en/digital-marketing-pricing/" },
  { path: "/שיווק-מקצויי-לקהל-דובר-רוסית/", finalPath: "/שיווק-מקצועי-לקהל-דובר-רוסית/" },
];
for (const { path: p, finalPath } of redirectCases) {
  const hops = await fetchChain(`${base}${p}`);
  const redirects = hops.filter((h) => h.status >= 300 && h.status < 400);
  const end = hops.at(-1);
  const endHtml =
    end?.status === 200
      ? await (await fetch(end.url, { headers: { "User-Agent": GOOGLEBOT } })).text()
      : "";
  const canon = canonFromHtml(endHtml);
  const expectedCanon = `https://adwrks.co.il${finalPath}`;
  record(
    `redirect-${p}`,
    redirects.length === 1 &&
      redirects[0].status === 308 &&
      end?.status === 200 &&
      normalizeUrlKey(end?.url ?? "") === normalizeUrlKey(`${base}${finalPath}`) &&
      normalizeUrlKey(canon ?? "") === normalizeUrlKey(expectedCanon),
    JSON.stringify({ hops: hops.map((h) => [h.status, h.location]), canon }),
  );
}

const out = path.join(WEB, "..", "migration-audit", "seo-final-verify-pr90.json");
fs.writeFileSync(out, JSON.stringify({ base, ...results }, null, 2));
console.log(`\nWrote ${out}`);
process.exit(results.pass ? 0 : 1);