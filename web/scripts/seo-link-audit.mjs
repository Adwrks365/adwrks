#!/usr/bin/env node
/**
 * Extract internal links from production HTML and check targets.
 * Run: node web/scripts/seo-link-audit.mjs [--base=https://adwrks.co.il]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(__dirname, "..");
const GOOGLEBOT =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

function parseArgs() {
  let base = "https://adwrks.co.il";
  let seeds = null;
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--base=")) base = arg.slice(7).replace(/\/$/, "");
    if (arg.startsWith("--seeds=")) seeds = arg.slice(8);
  }
  return { base, seeds };
}

function loadPaths() {
  const index = JSON.parse(
    fs.readFileSync(path.join(WEB, "src/generated/routable-path-index.json"), "utf8"),
  );
  return index.paths;
}

function extractLinks(html, pageUrl) {
  const base = new URL(pageUrl);
  const links = [];
  const re = /<a\s+[^>]*href=["']([^"'#?]+(?:\?[^"']*)?)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html))) {
    let href = m[1].trim();
    if (!href || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:"))
      continue;
    try {
      const abs = new URL(href, base);
      const text = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
      links.push({ href: abs.href, pathname: abs.pathname, text });
    } catch {
      /* skip */
    }
  }
  return links;
}

async function headOrGet(url) {
  let res = await fetch(url, {
    headers: { "User-Agent": GOOGLEBOT },
    redirect: "manual",
  });
  if (res.status === 405) {
    res = await fetch(url, {
      method: "GET",
      headers: { "User-Agent": GOOGLEBOT },
      redirect: "manual",
    });
  }
  return res;
}

async function followToFinal(url) {
  let current = url;
  const chain = [];
  for (let i = 0; i < 6; i++) {
    const res = await headOrGet(current);
    chain.push({ url: current, status: res.status });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) break;
      current = new URL(loc, current).href;
      continue;
    }
    return { finalUrl: current, finalStatus: res.status, chain };
  }
  return { finalUrl: current, finalStatus: chain.at(-1)?.status ?? 0, chain };
}

async function pool(items, limit, fn) {
  const results = [];
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

const { base, seeds } = parseArgs();
const allPaths = loadPaths();
const seedPaths = seeds
  ? seeds.split(",")
  : [
      "/",
      "/שירותי-שיווק-דיגיטלי/",
      "/seo/",
      "/google-ads/",
      "/website-building/",
      "/en/",
      "/en/digital-marketing-agency/",
      ...allPaths.filter((p) => p.includes("digital-marketing") || p.includes("tag")).slice(0, 30),
    ];

const uniqueSeeds = [...new Set(seedPaths.map((p) => (p.startsWith("/") ? p : `/${p}`)))];

const internalLinks = new Map();

for (const pathname of uniqueSeeds) {
  const pageUrl = `${base}${pathname}`;
  try {
    const res = await fetch(pageUrl, {
      headers: { "User-Agent": GOOGLEBOT },
      redirect: "follow",
    });
    if (res.status !== 200) continue;
    const html = await res.text();
    for (const link of extractLinks(html, pageUrl)) {
      if (!link.href.startsWith(base)) continue;
      const key = link.href.split("?")[0];
      if (!internalLinks.has(key)) {
        internalLinks.set(key, { target: key, sources: [] });
      }
      internalLinks.get(key).sources.push({
        from: pageUrl,
        anchor: link.text,
        href: link.href,
      });
    }
  } catch (e) {
    console.error("seed fail", pathname, e.message);
  }
}

console.log(`Collected ${internalLinks.size} unique internal targets from ${uniqueSeeds.length} seeds`);

const targets = [...internalLinks.keys()];
const checked = await pool(targets, 12, async (targetUrl) => {
  const { finalUrl, finalStatus, chain } = await followToFinal(targetUrl);
  return {
    targetUrl,
    finalUrl,
    finalStatus,
    chain,
    sources: internalLinks.get(targetUrl).sources,
  };
});

const broken = checked.filter((c) => c.finalStatus === 404 || c.finalStatus === 410);
const client4xx = checked.filter((c) => c.finalStatus >= 400 && c.finalStatus < 500);
const redirects = checked.filter((c) => c.chain.length > 1);

const out = path.join(WEB, "..", "migration-audit", "seo-link-audit-2026-12-13.json");
fs.writeFileSync(
  out,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      base,
      seedCount: uniqueSeeds.length,
      uniqueTargets: targets.length,
      broken,
      client4xx,
      redirects: redirects.slice(0, 50),
    },
    null,
    2,
  ),
);
console.log(`Broken: ${broken.length}, 4xx: ${client4xx.length}, redirects from links: ${redirects.length}`);
console.log(`Wrote ${out}`);
if (broken.length) console.log(JSON.stringify(broken, null, 2));