import type { Locale } from "@/i18n/routing";
import { normalizePath } from "@/lib/content/paths";
import { htmlHasArticleLead, LEAD_ASIDE_RE } from "@/lib/content/article-content-blocks";

export const CLUSTER_WAVE1_MARKER = "adwrks-cluster-wave1-2026";

type Wave1Patch = {
  locales: Locale[];
  postMarker: string;
  skipIfHrefPresent: string;
  sentence: Record<Locale, string>;
};

const PATCHES: Record<string, Wave1Patch> = {
  "/קידום-אתרים-מדריך-למתחילים/": {
    locales: ["he"],
    postMarker: "elementor-21115",
    skipIfHrefPresent: "/בדיקת-אתר/",
    sentence: {
      he: "לפני שלב המחקר, <a href=\"/בדיקת-אתר/\">היכנסו לכלי בדיקת הנראות</a> עם עד שלושה ביטויים — תמונת מצב בגוגל וב-AI, לא הבטחת דירוג.",
      en: "",
    },
  },
  "/מדריך-קידום-העסק-בגוגל/": {
    locales: ["he"],
    postMarker: "elementor-19121",
    skipIfHrefPresent: "/בדיקת-אתר/",
    sentence: {
      he: "אחרי פרופיל עסקי ואתר בסיסי, <a href=\"/בדיקת-אתר/\">בדיקת נראות העסק</a> עוזרת לראות איפה אתם עומדים היום בחיפוש ובתשובות AI (ללא התחייבות).",
      en: "",
    },
  },
  "/פרסום-בגוגל-מפות/": {
    locales: ["he"],
    postMarker: "elementor-20155",
    skipIfHrefPresent: "/בדיקת-אתר/",
    sentence: {
      he: "מעבר למפות, כדאי לבדוק גם <a href=\"/בדיקת-אתר/\">נראות אורגנית וסקירות AI</a> — הכלי לא מודד דירוג במפות, אלא דגימה בחיפוש ובמודלים.",
      en: "",
    },
  },
  "/קידום-ממומן-מול-קידום-אורגני/": {
    locales: ["he"],
    postMarker: "elementor-21860",
    skipIfHrefPresent: "/בדיקת-אתר/",
    sentence: {
      he: "בצד האורגני, אפשר להתחיל מ<a href=\"/בדיקת-אתר/\">בדיקת מיקום ונראות בחינם</a> לפני שמגדילים תקציב ממומן.",
      en: "",
    },
  },
  "/צמיחה-עסקית-באמצעות-קידום-באינטרנט/": {
    locales: ["he"],
    postMarker: "elementor-19100",
    skipIfHrefPresent: "/בדיקת-אתר/",
    sentence: {
      he: "לפני שמפזרים תקציב על ערוצים, כדאי להריץ <a href=\"/בדיקת-אתר/\">בדיקת נראות בגוגל וב-AI</a> — כדי לדעת מה כבר עובד ומה חסר.",
      en: "",
    },
  },
  "/google-business-profile/": {
    locales: ["he"],
    postMarker: "elementor-14288",
    skipIfHrefPresent: "/בדיקת-אתר/",
    sentence: {
      he: "לאחר שיפור הפרופיל, <a href=\"/בדיקת-אתר/\">בדיקת נראות אונליין</a> מראה גם נוכחות באתר, בחיפוש ובתשובות AI — בנפרד מדירוג במפות.",
      en: "",
    },
  },
  "/קידום-אתרים-בגוגל/": {
    locales: ["he"],
    postMarker: "elementor-19428",
    skipIfHrefPresent: "/בדיקת-אתר/",
    sentence: {
      he: "לפני השקעה בקידום, אפשר לבדוק נקודת פתיחה עם <a href=\"/בדיקת-אתר/\">כלי בדיקת הנראות החינמי</a> (דגימה, לא הבטחת מיקום).",
      en: "",
    },
  },
  "/שיפור-מהירות-אתר-2026-pagespeed/": {
    locales: ["he"],
    postMarker: "elementor-22310",
    skipIfHrefPresent: "/בדיקת-אתר/",
    sentence: {
      he: "מהירות היא חלק מהתמונה — לנראות בחיפוש וב-AI אפשר להשתמש ב<a href=\"/בדיקת-אתר/\">בדיקת נראות העסק</a> לצד <a href=\"/כלי-בדיקה/בדיקת-מהירות-אתר/\">כלי בדיקת המהירות</a> (המאמר נשאר למדריך מעמיק).",
      en: "",
    },
  },
  "/עתיד-ה-seo-כך-ייראה-הקידום-האורגני-ב-2025-ומעב/": {
    locales: ["he"],
    postMarker: "elementor-21817",
    skipIfHrefPresent: "/בדיקת-אתר/",
    sentence: {
      he: "רוצים לראות איך העסק נראה היום? <a href=\"/בדיקת-אתר/\">היכנסו לכלי בדיקת הנראות</a> לפני שמשנים אסטרטגיה.",
      en: "",
    },
  },
  "/en/seo-guide-for-beginners/": {
    locales: ["en"],
    postMarker: "elementor-21115",
    skipIfHrefPresent: "/en/website-check/",
    sentence: {
      he: "",
      en: "Before keyword research, <a href=\"/en/website-check/\">open our free visibility check</a> with up to three phrases — a snapshot on Google and AI, not a ranking guarantee.",
    },
  },
  "/en/paid-vs-organic-seo/": {
    locales: ["en"],
    postMarker: "elementor-21860",
    skipIfHrefPresent: "/en/website-check/",
    sentence: {
      he: "",
      en: "On the organic side, start with a <a href=\"/en/website-check/\">free visibility check</a> before you scale paid budget.",
    },
  },
  "/en/business-growth-through-seo/": {
    locales: ["en"],
    postMarker: "elementor-19100",
    skipIfHrefPresent: "/en/website-check/",
    sentence: {
      he: "",
      en: "Before spreading budget across channels, run the <a href=\"/en/website-check/\">business visibility check</a> to see what already works and what is missing.",
    },
  },
  "/en/google-maps-advertising/": {
    locales: ["en"],
    postMarker: "elementor-20155",
    skipIfHrefPresent: "/en/website-check/",
    sentence: {
      he: "",
      en: "Beyond Maps listings, a <a href=\"/en/website-check/\">free organic and AI visibility check</a> samples how you appear in search and model answers — not map rankings.",
    },
  },
  "/en/google-business-profile/": {
    locales: ["en"],
    postMarker: "elementor-14288",
    skipIfHrefPresent: "/en/website-check/",
    sentence: {
      he: "",
      en: "After improving the profile, the <a href=\"/en/website-check/\">free visibility check</a> also shows site, search, and AI answer signals — separate from map rankings.",
    },
  },
  "/en/google-seo/": {
    locales: ["en"],
    postMarker: "elementor-19428",
    skipIfHrefPresent: "/en/website-check/",
    sentence: {
      he: "",
      en: "Before investing in SEO, see your starting point with the <a href=\"/en/website-check/\">free website visibility tool</a> (a sample, not a position guarantee).",
    },
  },
  "/en/future-of-seo-2025/": {
    locales: ["en"],
    postMarker: "elementor-21817",
    skipIfHrefPresent: "/en/website-check/",
    sentence: {
      he: "",
      en: "Want a current snapshot? <a href=\"/en/website-check/\">Open the free visibility check</a> before you change strategy.",
    },
  },
  "/en/website-speed-optimization-2026-pagespeed/": {
    locales: ["en"],
    postMarker: "elementor-22310",
    skipIfHrefPresent: "/en/website-check/",
    sentence: {
      he: "",
      en: "Speed is one piece of the puzzle — pair the <a href=\"/en/tools/website-speed-test/\">speed test tool</a> (this article stays the in-depth guide) with the <a href=\"/en/website-check/\">visibility check</a> for Google and AI answers.",
    },
  },
};

function proseAlreadyLinks(html: string, href: string): boolean {
  const needles = [`href="${href}"`, `href='${href}'`];
  for (const needle of needles) {
    let idx = 0;
    while ((idx = html.indexOf(needle, idx)) !== -1) {
      const blockStart = Math.max(html.lastIndexOf("<p", idx), html.lastIndexOf("<li", idx));
      if (blockStart !== -1 && blockStart < idx) return true;
      idx += needle.length;
    }
  }
  return false;
}

function appendToLead(html: string, pathKey: string, paragraphHtml: string): string {
  if (html.includes(`data-adwrks-wave1="${pathKey}"`)) return html;
  const leadMatch = html.match(LEAD_ASIDE_RE);
  if (!leadMatch) return html;
  const lead = leadMatch[0];
  const updated = lead.replace(
    "</aside>",
    `<p class="adwrks-article-lead__text" data-adwrks-content="${CLUSTER_WAVE1_MARKER}" data-adwrks-wave1="${pathKey}">${paragraphHtml}</p></aside>`,
  );
  return html.replace(lead, updated);
}

function injectAfterContentOpen(html: string, pathKey: string, paragraphHtml: string, postMarker: string): string {
  if (!html.includes(postMarker)) return html;
  if (html.includes(`data-adwrks-wave1="${pathKey}"`)) return html;
  const wrap = '<div class="elementor-widget-wrap elementor-element-populated">';
  const at = html.indexOf(wrap);
  if (at === -1) return html;
  const block = `<p class="adwrks-cluster-wave1-context" data-adwrks-content="${CLUSTER_WAVE1_MARKER}" data-adwrks-wave1="${pathKey}">${paragraphHtml}</p>`;
  const insertAt = at + wrap.length;
  return `${html.slice(0, insertAt)}${block}${html.slice(insertAt)}`;
}

/** Wave 1 — internal links to visibility + speed tools (idempotent). */
export function applyArticleClusterWave1Linking2026(html: string, pagePath: string, locale: Locale): string {
  const key = normalizePath(pagePath);
  const patch = PATCHES[key];
  if (!patch || !patch.locales.includes(locale)) return html;
  if (!html.includes(patch.postMarker)) return html;
  if (proseAlreadyLinks(html, patch.skipIfHrefPresent)) return html;

  const paragraph = patch.sentence[locale];
  if (!paragraph) return html;

  if (htmlHasArticleLead(html)) {
    return appendToLead(html, key, paragraph);
  }
  return injectAfterContentOpen(html, key, paragraph, patch.postMarker);
}

export const CLUSTER_WAVE1_PATHS = Object.keys(PATCHES);