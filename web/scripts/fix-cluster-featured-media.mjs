/**
 * Align featuredMedia + ogImage for wave3 + Russian sector articles (knowledge hub cards).
 * Run: node web/scripts/fix-cluster-featured-media.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const HE = path.join(root, "src/data/content");
const EN = path.join(root, "src/data/content-en");

/** postId -> { mediaId, ogFile, altHe } */
const MAP = {
  22850: {
    mediaId: 22289,
    ogFile: "google-search-console-removebg.webp",
    altHe: "בדיקת מיקום אתר בגוגל — Google Search Console",
  },
  22851: {
    mediaId: 22415,
    ogFile: "Aeo-search-e1770634863897.webp",
    altHe: "מחקר מילות מפתח ובחירת ביטויי חיפוש לקידום",
  },
  22840: {
    mediaId: 22126,
    ogFile: "5-4.webp",
  },
  22841: {
    mediaId: 20373,
    ogFile: "marketing-russian.webp",
    altHe: "קידום אתרים ברוסית — SEO לקהל דובר רוסית בישראל",
  },
};

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function writeJson(p, data, pretty = false) {
  fs.writeFileSync(p, pretty ? JSON.stringify(data, null, 2) + "\n" : JSON.stringify(data));
}

const posts = readJson(path.join(HE, "posts.json"));
const enPosts = readJson(path.join(EN, "posts.json"));
const seo = readJson(path.join(HE, "seo.json"));
const enSeo = readJson(path.join(EN, "seo.json"));
const media = readJson(path.join(HE, "media.json"));

const mediaById = new Map(media.map((m) => [m.id, m]));
const report = [];

for (const [idStr, cfg] of Object.entries(MAP)) {
  const id = Number(idStr);
  const ogUrl = `https://adwrks.co.il/wp-content/uploads/${cfg.ogFile}`;

  for (const post of [posts, enPosts].flatMap((arr) => arr.filter((p) => p.id === id))) {
    const before = post.featuredMedia;
    post.featuredMedia = cfg.mediaId;
    report.push({ id, locale: post.link.includes("/en/") ? "en" : "he", before, after: cfg.mediaId });
  }

  const hePost = posts.find((p) => p.id === id);
  const heSeo = seo.find((r) => r.url === hePost?.link);
  if (heSeo) heSeo.ogImage = ogUrl;

  const enPost = enPosts.find((p) => p.id === id);
  if (enPost) {
    const enPath = new URL(enPost.link).pathname;
    const enSeoRec = enSeo.find((r) => r.url === enPath);
    if (enSeoRec) enSeoRec.ogImage = ogUrl;
  }

  if (cfg.altHe) {
    const rec = mediaById.get(cfg.mediaId);
    if (rec) rec.altText = cfg.altHe;
  }
}

writeJson(path.join(HE, "posts.json"), posts);
writeJson(path.join(EN, "posts.json"), enPosts, true);
writeJson(path.join(HE, "seo.json"), seo);
writeJson(path.join(EN, "seo.json"), enSeo);
writeJson(path.join(HE, "media.json"), media);

console.log(JSON.stringify(report, null, 2));