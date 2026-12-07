import type { AnalyzablePage } from "@/lib/site-check/findings";
import { stripVisualMarks } from "./clean-business-name";
import { extractJsonLdObjects, nodeTypes } from "./json-ld";
import { isMarketingClaim } from "./marketing-claims";

const YEAR = /(?:^|\D)(?:19|20)\d{2}(?:\D|$)/;
const LISTICLE = /^\d+\s/;
const ARTICLE_HINT =
  /מדריך|טיפים|איך\s|למה\s|מה\s+זה|כמה\s+עולה|כל\s+מה\s+ש|השוואה\s+בין|סיפור|ראיון|\bguide\b|\btips\b|\bhow\s+to\b|\bwhy\b|\bwhat\s+is\b|\bvs\.?\b|\breview\b|\bcase\s+study\b/i;

const ARTICLE_PATH =
  /\/(?:blog|news|articles?|posts?|magazine|tag|tags|author|press|stories|resources|insights|מאמרים|בלוג|חדשות|מגזין|כתבות)(?:\/|$)|\/(?:19|20)\d{2}\//i;

/** Menu labels that name a page type, not something the business sells. */
export const NAV_LABEL_NOISE = new Set(
  [
    "בית", "דף הבית", "ראשי", "אודות", "אודותינו", "עלינו", "מי אנחנו", "צור קשר", "צרו קשר", "יצירת קשר",
    "בלוג", "מאמרים", "חדשות", "כתבות", "מגזין", "המלצות", "לקוחות ממליצים", "לקוחות", "הלקוחות שלנו",
    "גלריה", "תמונות", "שאלות נפוצות", "שאלות ותשובות", "מחירון", "מחירים", "הצהרת נגישות", "נגישות",
    "תקנון", "מדיניות פרטיות", "תנאי שימוש", "קריירה", "דרושים", "התחברות", "הרשמה", "החשבון שלי",
    "עגלה", "עגלת קניות", "קופה", "חנות", "מבצעים", "מותגים", "כרטיס מתנה", "פרויקטים", "תיק עבודות",
    "שירותים", "השירותים שלנו", "שירותינו", "המוצרים שלנו", "מוצרים", "פתרונות", "צוות", "הצוות",
    "סניפים", "אזורי שירות", "תמיכה", "עזרה", "עברית", "english",
    "home", "about", "about us", "who we are", "contact", "contact us", "blog", "news", "articles",
    "testimonials", "reviews", "customers", "our customers", "case studies", "gallery", "faq", "pricing",
    "plans", "careers", "jobs", "login", "log in", "sign in", "sign up", "register", "my account", "account",
    "cart", "checkout", "shop", "store", "sale", "new arrivals", "brands", "gift cards", "portfolio",
    "projects", "services", "our services", "products", "our products", "solutions", "features",
    "integrations", "enterprise", "team", "our team", "privacy policy", "privacy", "terms", "terms of service",
    "accessibility", "resources", "docs", "documentation", "support", "help", "partners", "press", "events",
    "webinars", "community", "changelog", "roadmap", "api", "status", "demo", "book a demo", "get started",
    "free trial", "start free trial", "download", "locations", "more",
    "יתרונות", "החוויה", "למה לבחור בנו", "למה אנחנו", "המלצות", "איך זה עובד",
    "advantages", "the experience", "why choose us", "why us", "how it works", "our story",
    "what our customers say", "what customers say",
    "פודקאסט", "podcast", "מומלצים", "recommended", "בחינם", "free", "חם מבית הדפוס",
    "הרווחה וחוויית הפינוק", "חוויית הפינוק", "הרווחה", "wellness and relaxation",
  ].map((s) => s.toLowerCase()),
);

function normalize(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** True when text is a generic nav/footer label — never a business name. */
export function isNavigationLabel(text: string): boolean {
  const t = normalize(stripVisualMarks(text)).toLowerCase().replace(/[.:]+$/, "");
  if (!t) return true;
  if (NAV_LABEL_NOISE.has(t)) return true;
  if (/^(?:דף\s+)?(?:ה)?בית$/.test(t)) return true;
  if (/^home(page)?$/.test(t)) return true;
  return false;
}

/** Rejects article titles, years, listicles, questions and generic menu labels. */
export function isServiceCandidate(text: string): boolean {
  const t = normalize(text);
  if (/\p{Extended_Pictographic}/u.test(t)) return false;
  if (t.length < 3 || t.length > 60) return false;
  if (isMarketingClaim(t)) return false;
  if (/^כל\s+(?:ה)?מוצר/i.test(t) || /^(?:all\s+products|shop\s+all)$/i.test(t)) return false;
  if (/^(?:להתאהב\s+מהעמוד|התשיעייה\s+לחברי|חם\s+מבית\s+הדפוס)/i.test(t)) return false;
  if (t.split(" ").length > 7) return false;
  if (YEAR.test(t) || LISTICLE.test(t) || /[?!]/.test(t)) return false;
  if (ARTICLE_HINT.test(t)) return false;
  if (isNavigationLabel(t)) return false;
  if (/מחירון/.test(t)) return false;
  if (/^(?:ה)?(?:שירותים|טיפולים|מוצרים|הטיפולים|השירותים)\s+שלנו$/i.test(t)) return false;
  if (/\bשלנו\b/i.test(t) && t.split(/\s+/).length <= 5) return false;
  if (/^our\s+(services|treatments|products)\b/i.test(t)) return false;
  return true;
}

function decodedPath(url: string): string {
  try {
    const path = new URL(url).pathname;
    try {
      return decodeURIComponent(path);
    } catch {
      return path;
    }
  } catch {
    return "";
  }
}

export function isArticleUrl(url: string): boolean {
  return ARTICLE_PATH.test(decodedPath(url));
}

function sameSiteInnerLink(href: string, homeUrl: string): boolean {
  try {
    const link = new URL(href);
    const home = new URL(homeUrl);
    const strip = (h: string) => h.replace(/^www\./i, "").toLowerCase();
    if (strip(link.hostname) !== strip(home.hostname)) return false;
    return link.pathname.replace(/\/+$/, "") !== home.pathname.replace(/\/+$/, "");
  } catch {
    return false;
  }
}

/** Main-menu items on the homepage that lead to inner, non-article pages. */
export function navServiceCandidates(home: AnalyzablePage | undefined, limit = 8): string[] {
  if (!home?.readable) return [];
  const out: string[] = [];
  for (const link of home.parsed.navLinks ?? []) {
    const text = normalize(link.text ?? "");
    if (!text || out.includes(text)) continue;
    if (!sameSiteInnerLink(link.href, home.url) || isArticleUrl(link.href)) continue;
    if (!isServiceCandidate(text)) continue;
    out.push(text);
    if (out.length >= limit) break;
  }
  return out;
}

function stringName(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && typeof (value as { name?: unknown }).name === "string") {
    return (value as { name: string }).name;
  }
  return null;
}

/**
 * Service names declared in structured data (Service, OfferCatalog, makesOffer). Individual Product
 * nodes are skipped — on stores they are SKUs, not what the business "offers".
 */
export function structuredServiceNames(htmls: Iterable<string>, limit = 8): string[] {
  const out: string[] = [];
  const push = (raw: unknown) => {
    const name = stringName(raw);
    if (!name) return;
    const t = normalize(name);
    if (isServiceCandidate(t) && !out.includes(t)) out.push(t);
  };
  for (const html of htmls) {
    for (const node of extractJsonLdObjects(html)) {
      const types = nodeTypes(node);
      if (types.some((t) => /^Service$/i.test(t))) push(node["name"] ?? node["serviceType"]);
      for (const key of ["makesOffer", "hasOfferCatalog"] as const) {
        const value = node[key];
        const list = Array.isArray(value) ? value : value ? [value] : [];
        for (const entry of list) {
          if (!entry || typeof entry !== "object") continue;
          const e = entry as Record<string, unknown>;
          push(e["itemOffered"] ?? e["name"]);
          const items = e["itemListElement"];
          if (Array.isArray(items)) {
            for (const item of items) {
              if (item && typeof item === "object") {
                const it = item as Record<string, unknown>;
                push(it["itemOffered"] ?? it["name"]);
              }
            }
          }
        }
      }
      if (out.length >= limit) return out;
    }
  }
  return out;
}
