/**
 * Content cluster wave 3 — two new HE+EN article pairs (ranking check + keyword selection).
 * Run from web/: node scripts/add-content-cluster-wave3-articles.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildArticleBodies, HERO_PHRASE, HERO_RANK } from "./lib/content-cluster-wave3-bodies.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const HE_DATA = path.join(ROOT, "src", "data", "content");
const EN_DATA = path.join(ROOT, "src", "data", "content-en");
const ROUTES_TS = path.join(ROOT, "src", "i18n", "routes.ts");
const GENERATE_I18N = path.join(__dirname, "generate-i18n-data.mjs");

const MARKER = "adwrks-cluster-wave3-2026-12";
const PUBLISHED = "2026-12-06T09:30:00";

function section(inner, elementorId) {
  return `<div data-elementor-type="wp-post" data-elementor-id="${elementorId}" class="elementor elementor-${elementorId}" data-elementor-post-type="post">
<section class="elementor-section elementor-top-section elementor-element elementor-section-boxed elementor-section-height-default" data-element_type="section">
<div class="elementor-container elementor-column-gap-default">
<div class="elementor-column elementor-col-100 elementor-top-column">
<div class="elementor-widget-wrap elementor-element-populated">
<!-- ${MARKER} -->
${inner}
</div></div></div></section></div>`;
}

function hero(img, alt) {
  return `<div class="elementor-element elementor-widget elementor-widget-image" data-widget_type="image.default"><figure class="wp-caption"><img src="${img.replace("https://adwrks.co.il", "")}" alt="${alt}" width="1200" height="630" loading="eager" decoding="async"/></figure></div>`;
}

function h2(text) {
  return `<div class="elementor-element elementor-widget elementor-widget-heading" data-widget_type="heading.default"><h2 class="elementor-heading-title elementor-size-default">${text}</h2></div>`;
}

function h3(text) {
  return `<div class="elementor-element elementor-widget elementor-widget-heading" data-widget_type="heading.default"><h3 class="elementor-heading-title elementor-size-default">${text}</h3></div>`;
}

function prose(html) {
  return `<div class="elementor-element elementor-widget elementor-widget-text-editor" data-widget_type="text-editor.default">${html}</div>`;
}

function faqSchema(questions) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

function seoRecord(url, meta, ogImage) {
  return {
    url,
    title: meta.title,
    metaDescription: meta.description,
    robots: "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
    canonical: url,
    ogTitle: meta.title,
    ogDescription: meta.description,
    ogImage,
    jsonLd: [faqSchema(meta.faq)],
  };
}

const {
  rankFaqHe,
  rankFaqEn,
  phraseFaqHe,
  phraseFaqEn,
  rankHeBody,
  rankEnBody,
  phraseHeBody,
  phraseEnBody,
} = buildArticleBodies({ hero, h2, h3, prose });

const RANK_HE_PATH = "/איך-לבדוק-מיקום-בגוגל-בחינם/";
const RANK_EN_PATH = "/en/how-to-check-google-rankings-free/";
const PHRASE_HE_PATH = "/בחירת-ביטויי-חיפוש-לקידום/";
const PHRASE_EN_PATH = "/en/choosing-search-phrases-seo/";

const ARTICLES = [
  {
    id: 22850,
    hePath: RANK_HE_PATH,
    enPath: RANK_EN_PATH,
    slug: encodeURIComponent("איך-לבדוק-מיקום-בגוגל-בחינם"),
    enSlug: "how-to-check-google-rankings-free",
    titleHe: "איך לבדוק את מיקום האתר בגוגל בחינם? | מדריך מעשי",
    titleEn: "How to Check Your Google Rankings for Free | Practical Guide",
    excerptHe:
      "בדיקת מיקום בגוגל בחינם: גלישה בסתר, Google Search Console, מיקום ממוצע מול דגימה בכלי הנראות, טבלת השוואה ודוגמה לעסק מקומי.",
    excerptEn:
      "Free Google ranking checks: incognito limits, Search Console average position vs visibility-tool snapshots, comparison table, and a local business example.",
    heroOg: HERO_RANK,
    bodyHe: rankHeBody,
    bodyEn: rankEnBody,
    metaHe: {
      title: "איך לבדוק מיקום אתר בגוגל בחינם? ⋆ Adwrks 365",
      description:
        "איך לבדוק את מיקום האתר בגוגל בחינם: שיטות ידניות, Search Console וכלי בדיקת נראות עם עד 3 ביטויים. דגימה בלבד — לא הבטחת דירוג.",
      faq: rankFaqHe,
    },
    metaEn: {
      title: "How to Check Google Rankings for Free ⋆ Adwrks 365",
      description:
        "Check your Google rankings for free: manual checks, Search Console, and our visibility tool with up to 3 phrases. Snapshots only — no ranking guarantees.",
      faq: rankFaqEn,
    },
  },
  {
    id: 22851,
    hePath: PHRASE_HE_PATH,
    enPath: PHRASE_EN_PATH,
    slug: encodeURIComponent("בחירת-ביטויי-חיפוש-לקידום"),
    enSlug: "choosing-search-phrases-seo",
    titleHe: "איך לבחור ביטויי חיפוש לקידום העסק? | מדריך מעשי",
    titleEn: "How to Choose Search Phrases for SEO | Practical Guide",
    excerptHe:
      "מחקר מילות מפתח: כוונות חיפוש, דוגמאות לעסק מקומי/ארצי/חנות, טבלת ביטוי כללי מול ממוקד ומקורות לרעיונות — בלי הבטחות דירוג.",
    excerptEn:
      "Keyword research: search intent, business-type examples, broad vs focused phrases, and idea sources — practical, no ranking promises.",
    heroOg: HERO_PHRASE,
    bodyHe: phraseHeBody,
    bodyEn: phraseEnBody,
    metaHe: {
      title: "בחירת ביטויי חיפוש לקידום העסק ⋆ Adwrks 365",
      description:
        "מדריך לבחירת ביטויי חיפוש לקידום: גילוי מול מותג, ניסוח מקומי, 3 ביטויים לכלי בדיקת הנראות ומעקב חוזר — תוכן מקורי מ-Adwrks 365.",
      faq: phraseFaqHe,
    },
    metaEn: {
      title: "Choosing Search Phrases for SEO ⋆ Adwrks 365",
      description:
        "How to choose search phrases: discovery vs brand, search intent, three visibility-tool queries, and keyword research tips — by Adwrks 365.",
      faq: phraseFaqEn,
    },
  },
];

function upsertPost(posts, post) {
  const i = posts.findIndex((p) => p.id === post.id);
  if (i >= 0) posts[i] = { ...posts[i], ...post };
  else posts.unshift(post);
}

function upsertSeo(seo, matchUrl, record) {
  const i = seo.findIndex((r) => r.url === matchUrl || r.canonical === matchUrl);
  if (i >= 0) seo[i] = { ...seo[i], ...record };
  else seo.push(record);
}

function linkFromPath(hePath) {
  const seg = hePath.slice(1, -1);
  return `https://adwrks.co.il/${encodeURIComponent(seg)}/`;
}

function injectPostEnIds() {
  let src = fs.readFileSync(GENERATE_I18N, "utf8");
  for (const a of ARTICLES) {
    const entry = `  ${a.id}: { slug: "${a.enSlug}", title: "${a.titleEn.replace(/\|/g, "—")}" },`;
    if (src.includes(`${a.id}:`)) continue;
    src = src.replace(
      /const POST_EN = \{\n/,
      `const POST_EN = {\n${entry}\n`,
    );
  }
  fs.writeFileSync(GENERATE_I18N, src, "utf8");
}

function injectRoutePairs() {
  let src = fs.readFileSync(ROUTES_TS, "utf8");
  const m = src.match(/export const ROUTE_PAIRS: RoutePair\[\] = (\[[\s\S]*?\]);/);
  if (!m) throw new Error("ROUTE_PAIRS block not found");
  const pairs = JSON.parse(m[1]);
  for (const a of ARTICLES) {
    if (pairs.some((p) => p.contentId === `post-${a.id}`)) continue;
    pairs.push({ he: a.hePath, en: a.enPath, contentId: `post-${a.id}` });
  }
  src = src.replace(m[1], JSON.stringify(pairs, null, 2));
  fs.writeFileSync(ROUTES_TS, src, "utf8");
}

const postsPath = path.join(HE_DATA, "posts.json");
const seoPath = path.join(HE_DATA, "seo.json");
const urlsPath = path.join(HE_DATA, "urls.json");
const enPostsPath = path.join(EN_DATA, "posts.json");
const enSeoPath = path.join(EN_DATA, "seo.json");
const enUrlsPath = path.join(EN_DATA, "urls.json");

const posts = JSON.parse(fs.readFileSync(postsPath, "utf8"));
const seo = JSON.parse(fs.readFileSync(seoPath, "utf8"));
const urls = JSON.parse(fs.readFileSync(urlsPath, "utf8"));
const enPosts = JSON.parse(fs.readFileSync(enPostsPath, "utf8"));
const enSeo = JSON.parse(fs.readFileSync(enSeoPath, "utf8"));
const enUrls = JSON.parse(fs.readFileSync(enUrlsPath, "utf8"));

const report = { updatedHe: [], updatedEn: [] };

for (const a of ARTICLES) {
  const heLink = linkFromPath(a.hePath);
  const enLink = `https://adwrks.co.il${a.enPath}`;
  const existing = posts.find((p) => p.id === a.id);
  const stamp = existing?.date ?? PUBLISHED;
  const modified = new Date().toISOString().slice(0, 19);

  upsertPost(posts, {
    id: a.id,
    slug: a.slug,
    link: heLink,
    title: a.titleHe,
    content: section(a.bodyHe, a.id),
    excerpt: a.excerptHe,
    date: stamp,
    modified,
    featuredMedia: a.id === 22850 ? 22289 : 22415,
    categories: [229, 1],
    tags: [],
  });

  upsertSeo(seo, heLink, seoRecord(heLink, a.metaHe, a.heroOg));

  if (!urls.sitemapUrls.includes(heLink)) urls.sitemapUrls.push(heLink);

  upsertPost(enPosts, {
    id: a.id,
    slug: a.enSlug,
    link: enLink,
    title: a.titleEn,
    content: section(a.bodyEn, a.id),
    excerpt: a.excerptEn,
    date: stamp,
    modified,
    featuredMedia: a.id === 22850 ? 22289 : 22415,
    categories: [229, 1],
    tags: [],
    pairedHePath: a.hePath,
  });

  const enSeoRec = seoRecord(enLink, a.metaEn, a.heroOg);
  enSeoRec.url = a.enPath;
  upsertSeo(enSeo, a.enPath, enSeoRec);

  if (!enUrls.sitemapUrls.includes(enLink)) enUrls.sitemapUrls.push(enLink);

  report.updatedHe.push(a.hePath);
  report.updatedEn.push(a.enPath);
}

fs.writeFileSync(postsPath, JSON.stringify(posts));
fs.writeFileSync(seoPath, JSON.stringify(seo));
fs.writeFileSync(urlsPath, JSON.stringify(urls));
fs.writeFileSync(enPostsPath, JSON.stringify(enPosts, null, 2) + "\n");
fs.writeFileSync(enSeoPath, JSON.stringify(enSeo));
fs.writeFileSync(enUrlsPath, JSON.stringify(enUrls));

injectPostEnIds();
injectRoutePairs();

console.log(JSON.stringify(report, null, 2));
console.log("Next: cd web && node scripts/generate-routable-path-index.mjs && npm run build");