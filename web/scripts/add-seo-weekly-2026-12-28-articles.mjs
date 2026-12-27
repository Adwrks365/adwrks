/**
 * SEO weekly 2026-12-28 — three new HE+EN guides.
 * Run from web/: node scripts/add-seo-weekly-2026-12-28-articles.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildSeoWeeklyArticleBodies,
  HERO_GADS_BUDGET,
  HERO_SEO_AI,
  HERO_STORE,
} from "./lib/seo-weekly-2026-12-28-article-bodies.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const HE_DATA = path.join(ROOT, "src", "data", "content");
const EN_DATA = path.join(ROOT, "src", "data", "content-en");
const ROUTES_TS = path.join(ROOT, "src", "i18n", "routes.ts");
const GENERATE_I18N = path.join(__dirname, "generate-i18n-data.mjs");

const MARKER = "adwrks-seo-weekly-2026-12-28-post";
const PUBLISHED = "2026-12-28T08:00:00";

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

function hero(src, alt) {
  const local = src.replace("https://adwrks.co.il", "");
  return `<div class="elementor-element elementor-widget elementor-widget-image" data-widget_type="image.default"><figure class="wp-caption"><img src="${local}" alt="${alt}" width="1200" height="630" loading="eager" decoding="async"/></figure></div>`;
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

function lead(locale, paragraphs) {
  const title = locale === "he" ? "בקצרה" : "At a glance";
  return `<aside class="adwrks-article-lead" data-adwrks-content="adwrks-article-lead-2026" aria-label="${title}">
<p class="adwrks-article-lead__title">${title}</p>
${paragraphs.map((p) => `<p class="adwrks-article-lead__text">${p}</p>`).join("")}
</aside>`;
}

function faqBlock(locale, items) {
  const title = locale === "he" ? "שאלות נפוצות" : "Frequently asked questions";
  const accordion = items
    .map(
      (item) => `<details class="adwrks-faq-item">
<summary class="adwrks-faq-item__summary"><span class="adwrks-faq-item__icon" aria-hidden="true"></span><span class="adwrks-faq-item__question">${item.q}</span></summary>
<div class="adwrks-faq-item__answer"><p>${item.a}</p></div>
</details>`,
    )
    .join("");
  return `<section class="adwrks-article-faq-block" data-adwrks-content="adwrks-article-faq-2026" data-element_type="section">
<div class="elementor-container elementor-column-gap-default">
<div class="elementor-element elementor-widget elementor-widget-heading" data-element_type="widget" data-widget_type="heading.default"><h2 class="elementor-heading-title elementor-size-default">${title}</h2></div>
<div class="adwrks-faq-accordion" data-adwrks-faq-accordion="exclusive" role="presentation">${accordion}</div>
</div></section>`;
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

const bodies = buildSeoWeeklyArticleBodies({ hero, h2, h3, prose });

const STORE_HE = "/כמה-עולה-להקים-חנות-אינטרנטית-ב-2027/";
const STORE_EN = "/en/online-store-setup-cost-2027/";
const SEO_AI_HE = "/קידום-אורגני-ובמנועי-חיפוש-ai-2027/";
const SEO_AI_EN = "/en/organic-seo-and-ai-search-2027/";
const BUDGET_HE = "/תקציב-פרסום-בגוגל-לעסקים/";
const BUDGET_EN = "/en/google-ads-budget-for-businesses/";

const ARTICLES = [
  {
    id: 22852,
    hePath: STORE_HE,
    enPath: STORE_EN,
    slug: encodeURIComponent("כמה-עולה-להקים-חנות-אינטרנטית-ב-2027"),
    enSlug: "online-store-setup-cost-2027",
    titleHe: "כמה עולה להקים חנות אינטרנטית ב-2027 ומה משפיע על המחיר?",
    titleEn: "Online Store Setup Cost in 2027 — What Affects Price?",
    excerptHe:
      "מדריך מקצועי: קטלוג מול חנות מלאה, סליקה, משלוחים ואינטגרציות — בלי מחירון מחייב. קישורים למחשבון, וורדפרס ושירות בניית חנות.",
    excerptEn:
      "Professional guide: catalog vs full store, payments, shipping, integrations — no binding price list. Links to calculator and e-commerce service.",
    heroOg: HERO_STORE,
    bodyHe: [
      lead("he", [
        "אין מחיר אחד להקמת חנות — יש אפיון. המדריך מסביר מה שואלים לפני הצעת מחיר ולאן ללכת באתר Adwrks.",
        "מדריך תכנון בלבד — הצעת מחיר לאחר אפיון.",
      ]),
      hero(HERO_STORE, "הקמת חנות אינטרנטית — גורמי מחיר"),
      ...bodies.storeHeBody,
      faqBlock("he", bodies.storeFaqHe),
    ].join(""),
    bodyEn: [
      lead("en", [
        "There is no single store price — scoping comes first. This guide explains what to ask before a quote.",
        "Planning guide only — a formal quote follows scoping.",
      ]),
      hero(HERO_STORE, "Online store setup — pricing factors"),
      ...bodies.storeEnBody,
      faqBlock("en", bodies.storeFaqEn),
    ].join(""),
    metaHe: {
      title: "כמה עולה להקים חנות אינטרנטית ב-2027? ⋆ Adwrks 365",
      description:
        "מה משפיע על עלות הקמת חנות אינטרנטית: קטלוג מול מכירה מקוונת, סליקה ומשלוחים. קישורים למחירון, מחשבון ושירות בניית חנות — ללא מחיר מחייב.",
      faq: bodies.storeFaqHe,
    },
    metaEn: {
      title: "Online Store Setup Cost 2027 ⋆ Adwrks 365",
      description:
        "What affects online store setup cost: catalog vs checkout, payments, shipping. Links to calculator and e-commerce service — no binding price.",
      faq: bodies.storeFaqEn,
    },
    featuredMedia: 20759,
  },
  {
    id: 22853,
    hePath: SEO_AI_HE,
    enPath: SEO_AI_EN,
    slug: encodeURIComponent("קידום-אורגני-ובמנועי-חיפוש-ai-2027"),
    enSlug: "organic-seo-and-ai-search-2027",
    titleHe: "קידום אורגני בגוגל ובמנועי חיפוש מבוססי AI בשנת 2027",
    titleEn: "Organic SEO and AI-Assisted Search in 2027",
    excerptHe:
      "איך לשלב SEO קלאסי עם תשובות AI בגוגל: עובדות, מבנה, Search Console Generative AI וקישורים לשירות SEO — בלי הבטחות.",
    excerptEn:
      "Blend classic SEO with Google AI surfaces: facts, structure, Search Console Generative AI, and links to SEO services.",
    heroOg: HERO_SEO_AI,
    bodyHe: [
      lead("he", [
        "SEO ב-2027 עדיין מבוסס אתר, תוכן ומדידה — AI משנה איך התוצאה נראית, לא את הצורך ביסוד.",
        "מבוסס על ניסיון סוכנות ותיעוד Google — לא הבטחת מיקום.",
      ]),
      hero(HERO_SEO_AI, "קידום אורגני וחיפוש AI"),
      ...bodies.seoAiHeBody,
      faqBlock("he", bodies.seoAiFaqHe),
    ].join(""),
    bodyEn: [
      lead("en", [
        "SEO in 2027 still needs site quality, content, and measurement — AI changes presentation, not fundamentals.",
      ]),
      hero(HERO_SEO_AI, "Organic SEO and AI search"),
      ...bodies.seoAiEnBody,
      faqBlock("en", bodies.seoAiFaqEn),
    ].join(""),
    metaHe: {
      title: "קידום אורגני וחיפוש AI 2027 ⋆ Adwrks 365",
      description:
        "מדריך לקידום אורגני בגוגל ובתכונות AI: תשובות ישירות, Search Console, קישורים לשירות SEO ומחירון מאושר — ללא הבטחות.",
      faq: bodies.seoAiFaqHe,
    },
    metaEn: {
      title: "Organic SEO & AI Search 2027 ⋆ Adwrks 365",
      description:
        "Guide to organic SEO and Google AI features: direct answers, Search Console, links to SEO services — no ranking guarantees.",
      faq: bodies.seoAiFaqEn,
    },
    featuredMedia: 22415,
  },
  {
    id: 22854,
    hePath: BUDGET_HE,
    enPath: BUDGET_EN,
    slug: encodeURIComponent("תקציב-פרסום-בגוגל-לעסקים"),
    enSlug: "google-ads-budget-for-businesses",
    titleHe: "כמה תקציב צריך לפרסום בגוגל לעסקים?",
    titleEn: "How Much Google Ads Budget Does a Business Need?",
    excerptHe:
      "תכנון תקציב מדיה מול דמי ניהול, יעדים מדידים וכלים חינמיים — מפריד בין «פרסום בגוגל לעסקים» לניהול קמפיין.",
    excerptEn:
      "Planning media vs management fees, measurable goals, and free tools — for businesses advertising on Google.",
    heroOg: HERO_GADS_BUDGET,
    bodyHe: [
      lead("he", [
        "תקציב פרסום בגוגל נקבע במכרז — קודם מגדירים יעד ומדידה, אחר כך מתאימים סכום יומי.",
        "מדריך תכנון; לא תחזית ROAS.",
      ]),
      hero(HERO_GADS_BUDGET, "תקציב פרסום בגוגל לעסקים"),
      ...bodies.budgetHeBody,
      faqBlock("he", bodies.budgetFaqHe),
    ].join(""),
    bodyEn: [
      lead("en", [
        "Google Ads budget is auction-based — set goals and tracking before daily spend.",
        "Planning guide, not an ROAS forecast.",
      ]),
      hero(HERO_GADS_BUDGET, "Google Ads budget for businesses"),
      ...bodies.budgetEnBody,
      faqBlock("en", bodies.budgetFaqEn),
    ].join(""),
    metaHe: {
      title: "תקציב פרסום בגוגל לעסקים ⋆ Adwrks 365",
      description:
        "כמה תקציב לפרסום בגוגל: הפרדת מדיה מניהול, מחשבון תקציב, מדריך עלות ושירות Google Ads — בלי מחיר קליק מומצא.",
      faq: bodies.budgetFaqHe,
    },
    metaEn: {
      title: "Google Ads Budget for Businesses ⋆ Adwrks 365",
      description:
        "How much budget for Google Ads: media vs management, calculators, cost guide, and Google Ads service — no invented CPC.",
      faq: bodies.budgetFaqEn,
    },
    featuredMedia: 21640,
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
    const titleEsc = a.titleEn.replace(/"/g, '\\"').replace(/\|/g, "—");
    const entry = `  ${a.id}: { slug: "${a.enSlug}", title: "${titleEsc}" },`;
    if (src.includes(`${a.id}:`)) continue;
    src = src.replace(/const POST_EN = \{\n/, `const POST_EN = {\n${entry}\n`);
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
  const modified = new Date().toISOString().slice(0, 19);

  upsertPost(posts, {
    id: a.id,
    slug: a.slug,
    link: heLink,
    title: a.titleHe,
    content: section(a.bodyHe, a.id),
    excerpt: a.excerptHe,
    date: PUBLISHED,
    modified,
    featuredMedia: a.featuredMedia,
    categories: [229, 1],
    tags: [],
  });

  upsertSeo(seo, heLink, seoRecord(heLink, a.metaHe, a.heroOg));
  if (!urls.sitemapUrls.includes(heLink)) urls.sitemapUrls.unshift(heLink);

  upsertPost(enPosts, {
    id: a.id,
    slug: a.enSlug,
    link: enLink,
    title: a.titleEn,
    content: section(a.bodyEn, a.id),
    excerpt: a.excerptEn,
    date: PUBLISHED,
    modified,
    featuredMedia: a.featuredMedia,
    categories: [229, 1],
    tags: [],
    pairedHePath: a.hePath,
  });

  const enSeoRec = seoRecord(enLink, a.metaEn, a.heroOg);
  enSeoRec.url = a.enPath;
  upsertSeo(enSeo, a.enPath, enSeoRec);
  if (!enUrls.sitemapUrls.includes(enLink)) enUrls.sitemapUrls.unshift(enLink);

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