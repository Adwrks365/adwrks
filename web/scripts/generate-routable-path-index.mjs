#!/usr/bin/env node
/**
 * Build-time routable URL index for middleware fast 404.
 * Mirrors getAllStaticParams + sitemap urls (pages, posts, categories, pagination).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.join(__dirname, "..");
const OUT_FILE = path.join(WEB_ROOT, "src", "generated", "routable-path-index.json");

const POSTS_PER_PAGE = 9;

/** Posts excluded from category/blog listings (must match loader.ts + locations/paths.ts). */
const HIDDEN_FROM_LISTINGS = new Set([
  "/סוכנות-פרסום-שיווק-בכרמיאל/",
  "/en/digital-marketing-agency-carmiel/",
]);

function isListedPost(post) {
  return !HIDDEN_FROM_LISTINGS.has(pathFromLink(post.link));
}

function normalizePath(input) {
  if (!input || input === "/") return "/";
  let p = input;
  if (p.startsWith("http")) {
    try {
      p = new URL(p).pathname;
    } catch {
      return "/";
    }
  }
  if (!p.startsWith("/")) p = `/${p}`;
  p = p
    .split("/")
    .map((s) => {
      if (!s) return s;
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    })
    .join("/");
  if (!p.endsWith("/")) p = `${p}/`;
  return p;
}

function pathFromLink(link) {
  return normalizePath(link);
}

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(WEB_ROOT, rel), "utf8"));
}

function collectLocalePaths(localeDir, locale) {
  const paths = new Set();
  const homePath = locale === "en" ? "/en/" : "/";
  paths.add(homePath);

  const urls = readJson(`${localeDir}/urls.json`);
  for (const raw of urls.sitemapUrls) {
    paths.add(normalizePath(raw));
  }

  const pages = readJson(`${localeDir}/pages.json`);
  for (const page of pages) {
    paths.add(pathFromLink(page.link));
  }

  const categories = readJson(`${localeDir}/categories.json`);
  const posts = readJson(`${localeDir}/posts.json`);

  for (const cat of categories) {
    paths.add(pathFromLink(cat.link));
    const catPosts = posts.filter(
      (p) => p.categories?.includes(cat.id) && isListedPost(p),
    );
    const totalPages = Math.max(1, Math.ceil(catPosts.length / POSTS_PER_PAGE));
    for (let page = 2; page <= totalPages; page++) {
      paths.add(normalizePath(`${pathFromLink(cat.link)}page/${page}/`));
    }
  }

  const blogPath = locale === "en" ? "/en/blog/" : "/blog/";
  paths.add(blogPath);
  const listedPosts = posts.filter(isListedPost);
  const blogPages = Math.ceil(listedPosts.length / POSTS_PER_PAGE);
  for (let page = 2; page <= blogPages; page++) {
    paths.add(normalizePath(`${blogPath}page/${page}/`));
  }

  return paths;
}

/** Legacy redirect sources (next.config) — must pass middleware before redirect. */
const REDIRECT_SOURCES = [
  "/plans/",
  "/plans",
  "/contact/",
  "/contact",
  "/en",
  "/רימרקטינג-מה-זה-ואיך-ולמה/",
  "/en/how-to-choose-digital-marketing-company/",
];

function readPathConstant(src, name) {
  const m = src.match(new RegExp(`${name} = "([^"]+)"`));
  return m ? normalizePath(m[1]) : null;
}

function collectLocationPathsFromSource() {
  const pathsFile = path.join(WEB_ROOT, "src/lib/pages/locations/paths.ts");
  const src = fs.readFileSync(pathsFile, "utf8");
  const block = src.slice(src.indexOf("export const LOCATION_ROUTES"), src.indexOf("];", src.indexOf("LOCATION_ROUTES")) + 2);
  const he = [];
  const en = [];
  for (const m of block.matchAll(/he: "([^"]+)"/g)) he.push(normalizePath(m[1]));
  const deferredEnJerusalemArea = readPathConstant(src, "JERUSALEM_AREA_EN_PATH");
  for (const m of block.matchAll(/en: "([^"]+)"/g)) {
    const p = normalizePath(m[1]);
    if (deferredEnJerusalemArea && p === deferredEnJerusalemArea) continue;
    en.push(p);
  }
  for (const value of [
    readPathConstant(src, "HUB_HE_PATH"),
    readPathConstant(src, "HUB_EN_PATH"),
    readPathConstant(src, "KARMIEL_HE_PATH"),
    readPathConstant(src, "KARMIEL_EN_PATH"),
    readPathConstant(src, "JERUSALEM_AREA_HE_PATH"),
  ]) {
    if (!value) continue;
    if (value.startsWith("/en/")) en.push(value);
    else he.push(value);
  }
  return { he, en };
}

const hePaths = collectLocalePaths("src/data/content", "he");
const enPaths = collectLocalePaths("src/data/content-en", "en");
const locationPaths = collectLocationPathsFromSource();
for (const p of locationPaths.he) hePaths.add(p);
  for (const p of locationPaths.en) enPaths.add(p);

  const siteCheckSrc = fs.readFileSync(path.join(WEB_ROOT, "src/lib/pages/site-check/paths.ts"), "utf8");
  const siteCheckHe = readPathConstant(siteCheckSrc, "SITE_CHECK_HE_PATH");
  const siteCheckEn = readPathConstant(siteCheckSrc, "SITE_CHECK_EN_PATH");
  if (siteCheckHe) hePaths.add(siteCheckHe);
  if (siteCheckEn) enPaths.add(siteCheckEn);

  const toolsSrc = fs.readFileSync(path.join(WEB_ROOT, "src/lib/tools/paths.ts"), "utf8");
  for (const name of [
    "TOOLS_HUB_HE_PATH",
    "TOOLS_HUB_EN_PATH",
    "TOOL_PAGESPEED_HE_PATH",
    "TOOL_PAGESPEED_EN_PATH",
    "TOOL_ROI_HE_PATH",
    "TOOL_ROI_EN_PATH",
    "TOOL_WEBSITE_COST_HE_PATH",
    "TOOL_WEBSITE_COST_EN_PATH",
    "TOOL_ROAS_HE_PATH",
    "TOOL_ROAS_EN_PATH",
    "TOOL_CPL_HE_PATH",
    "TOOL_CPL_EN_PATH",
    "TOOL_AD_BUDGET_HE_PATH",
    "TOOL_AD_BUDGET_EN_PATH",
    "TOOL_TRACKING_TAGS_HE_PATH",
    "TOOL_TRACKING_TAGS_EN_PATH",
    "TOOL_LEAD_READINESS_HE_PATH",
    "TOOL_LEAD_READINESS_EN_PATH",
  ]) {
    const p = readPathConstant(toolsSrc, name);
    if (!p) continue;
    if (p.startsWith("/en/")) enPaths.add(p);
    else hePaths.add(p);
  }

const all = new Set([...hePaths, ...enPaths, ...REDIRECT_SOURCES.map(normalizePath)]);

const payload = {
  generatedAt: new Date().toISOString(),
  count: all.size,
  paths: [...all].sort(),
};

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, `${JSON.stringify(payload)}\n`);
console.log(`Wrote ${payload.count} routable paths → ${path.relative(WEB_ROOT, OUT_FILE)}`);
