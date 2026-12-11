# דוח מסירה סופי — PR #81 Public Tools SEO & AEO

**תאריך:** 11.12.2026  
**PR:** https://github.com/Adwrks365/adwrks/pull/81  
**Commit SHA (HEAD):** `66fdcb079121ac7c9f4413dbbbde1b64719bf591`  
**Commit עיקרי:** `3ec9e94` — `feat(seo): public tools SEO and AEO P0-P1 optimization`  
**GSC:** לא הורץ — אין גישה מורשית.

---

## 1. PR #81 ו-Commit SHA

ראו למעלה. שני commits על הענף; ללא merge ל-`main`.

---

## 2. שורש תקלה 500 ב-`/בדיקת-אתר/`

| גורם | תיאור |
|------|--------|
| **Static/dynamic conflict** | ב-`[[...slug]]` עם `revalidate = 3600` ו-`generateStaticParams`, גישה ל-`searchParams` ב-RSC גרמה ל-`DYNAMIC_SERVER_USAGE` / שגיאת «Page changed from static to dynamic … reason: headers» ב-`next start`. |
| **Route conflict** | ניסיון route בתיקיית Unicode `[locale]/בדיקת-אתר/` ייצר קונפליקט עם shell סטטי של catch-all לעברית בלי prefix `/he/`. |
| **SSR** | H1 ל-`focus=seo` היה קודם ב-`useSearchParams` (client) — לא עמד בדרישת SSR לקמפיין. |
| **Rewrite** | לעברית, URL ציבורי `/בדיקת-אתר/` לא תואם את מבנה `[locale]/segment` כשה-locale מוסתר (`localePrefix: as-needed`). |
| **Build** | לא באג build כשלעצמו; הבעיה ב-runtime routing + dynamic APIs על עמוד שנבנה כ-SSG. |

---

## 3. הפתרון שנבחר (`site-check-he`)

1. **Routes ייעודיים דינמיים**  
   - `app/[locale]/site-check-he/page.tsx` (HE בלבד)  
   - `app/[locale]/website-check/page.tsx` (EN בלבד)  
   - `export const dynamic = "force-dynamic"` + `searchParams` ל-`focus=seo`  
   - לוגיקה משותפת: `_site-check/site-check-route.tsx`

2. **Middleware rewrite (פנימי בלבד)**  
   - כאשר `pathname === /בדיקת-אתר/` → rewrite ל-`/he/site-check-he/`  
   - **ה-URL בדפדפן נשאר** `/בדיקת-אתר/` (ללא redirect ציבורי).

3. **Catch-all**  
   - טיפול site-check הוסר מ-`[[...slug]]/page.tsx`  
   - site-check מסונן מ-`generateStaticParams` (מניעת SSG מיותר).

4. **מטא ו-Schema**  
   - `canonical` / JSON-LD ממשיכים להשתמש ב-`SITE_CHECK_HE_PATH` הציבורי (`/בדיקת-אתר/`), לא ב-`site-check-he`.

### אימות כתובות (production mode, פורט **3477**, `.next` נקי)

| URL | סטטוס | הערות |
|-----|--------|--------|
| `/בדיקת-אתר/` | 200 | |
| `/בדיקת-אתר/?focus=seo` | 200 | H1 SSR: «בדיקת SEO ומיקום האתר בגוגל וב-AI» |
| `/en/website-check/` | 200 | |
| `/he/site-check-he/` (ישיר) | **404** | אין כפילות ציבורית |
| `focus=seo` canonical | בסיס | `https://adwrks.co.il/בדיקת-אתר/` — ללא query, ללא `site-check-he` |

**אין noindex** על דף הקמפיין. **אין redirect** של URL קמפיין.

---

## 4. דף קמפיין Google Ads — אימות

| בדיקה | תוצאה |
|--------|--------|
| HTTP 200 | PASS (3477) |
| H1 SSR `focus=seo` | PASS |
| Canonical בסיס | PASS |
| טופס + שדה URL + כפתור שליחה | PASS (snapshot) |
| שינוי עיצוב LP | לא זוהה (רק `heroTitle` מהשרת) |
| `SiteCheckTool` ב-PR81 | הסרת `SiteCheckTitle` / `Suspense`; `pushLeadSubmitEvent` **נשמר** |
| `GoogleTags.tsx` | **לא שונה ב-PR81** (השוואה מול `86a0aa4`) |
| Console / gtag | בלוקאלי ללא consent — סקריפטים נדחים; לא נשלחו טפסים/המרות |
| Preview Vercel | **BLOCKED (SSO)** — 302 ל-`vercel.com/sso-api` |

---

## 5. טבלת סטטוס תיקוני SEO (מלאה)

| רכיב | סטטוס |
|------|--------|
| noindex `site-check-sample` | **Implemented** |
| EN `website-check` Meta Title | **Implemented** |
| EN `website-check` Meta Description | **Implemented** |
| H1 SSR `focus=seo` | **Implemented** |
| BreadcrumbList (כלים + hub) | **Implemented** |
| ItemList (9 כלים ב-hub) | **Implemented** |
| FAQPage (כשיש FAQ בתוכן) | **Implemented** |
| SoftwareApplication (עמודי כלי) | **Implemented** |
| קישורים פנימיים | **Implemented** |
| הפרדת כוונות / קניבליזציה | **Implemented** (קישורים; ללא canonical/redirect) |
| Hreflang | **Unchanged** (מנגנון קיים; אומת ב-smoke) |
| Sitemap 20 כלים | **Unchanged** (ללא `site-check-he`) |
| lastmod אמיתי | **Deferred** (המלצה נפרדת) |

---

## 6. ביטויי מפתח + מטא (20 עמודים)

**כל הביטויים המרכזיים — המלצה (ללא נפחי חיפוש / ללא GSC).**

### עברית

| URL | ביטוי מרכזי (המלצה) | משניים | כוונה |
|-----|-------------------|--------|--------|
| `/כלי-בדיקה/` | כלי בדיקה ומחשבונים שיווק דיגיטלי | מרכז כלים חינמי | ניווט / גילוי |
| `/בדיקת-אתר/` | בדיקת אתר בחינם | SEO, מיקום בגוגל, נראות AI | כלי בדיקה |
| `/כלי-בדיקה/בדיקת-מהירות-אתר/` | בדיקת מהירות אתר | PageSpeed, CWV | כלי |
| `/כלי-בדיקה/מחשבון-roi/` | מחשבון ROI לקמפיינים | תכנון תקציב | כלי |
| `/כלי-בדיקה/מחשבון-עלות-בניית-אתר/` | מחשבון עלות בניית אתר | אומדן מחיר | כלי |
| `/כלי-בדיקה/מחשבון-roas/` | מחשבון ROAS | החזר על הוצאה פרסום | כלי |
| `/כלי-בדיקה/מחשבון-עלות-ליד/` | מחשבון עלות ליד CPL | לידים בקמפיין | כלי |
| `/כלי-בדיקה/מחשבון-תקציב-פרסום/` | מחשבון תקציב פרסום | מדיה חודשית | כלי |
| `/כלי-בדיקה/בדיקת-תגי-מדידה/` | בדיקת תגי מדידה | GA4, GTM, Meta | כלי |
| `/כלי-בדיקה/בדיקת-מוכנות-לקבלת-פניות/` | בדיקת מוכנות לפניות | טופס, המרות | כלי |

**מטא עברית — שינוי מהותי רק בבדיקת אתר (יתר הכלים Unchanged ב-PR):**

| שדה | לפני (base `86a0aa4`) | אחרי |
|-----|----------------------|------|
| Title | בדיקת נראות לעסק \| Adwrks 365 | בדיקת אתר בחינם – SEO, מיקומים בגוגל ונראות ב-AI \| ADWRKS |
| H1 (ברירת מחדל) | בדיקת נראות לעסק | בדיקת נראות העסק בגוגל וב-AI – בחינם |
| H1 (`focus=seo`) | client-only (לא ב-HTML ראשוני) | בדיקת SEO ומיקום האתר בגוגל וב-AI (SSR) |

### English

| URL | Primary (recommended) | Intent |
|-----|----------------------|--------|
| `/en/tools/` | free digital marketing tools | hub |
| `/en/website-check/` | free site check | visibility tool |
| `/en/tools/website-speed-test/` | website speed test | tool |
| `/en/tools/roi-calculator/` | ROI calculator | tool |
| `/en/tools/website-cost-calculator/` | website cost calculator | tool |
| `/en/tools/roas-calculator/` | ROAS calculator | tool |
| `/en/tools/cpl-calculator/` | CPL calculator | tool |
| `/en/tools/advertising-budget-calculator/` | ad budget calculator | tool |
| `/en/tools/tracking-tag-checker/` | tracking tag check | tool |
| `/en/tools/lead-readiness-checker/` | lead readiness check | tool |

**EN website-check meta:**

| שדה | לפני | אחרי |
|-----|------|------|
| Title | Business visibility check \| Adwrks 365 (בחי נחתק ב-clamp ל-`…`) | Free site check — Google, SEO & AI visibility \| ADWRKS |
| Description | See whether customers find… (ארוך; נחתק) | See how your business appears on Google and in AI answers… (מותאם לאורך) |

שאר EN/HE כלי — Title/Description/H1 **ללא שינוי מבני ב-PR** (אומתו ב-smoke).

---

## 7. קניבליזציה — מה בוצע

| זוג | פעולה |
|-----|--------|
| מאמר מהירות ↔ כלי מהירות | קישורים ממאמרים/שירותים ל-`/כלי-בדיקה/בדיקת-מהירות-אתר/`; מאמר נשאר מדריך |
| מאמר ROI ↔ מחשבון | קישור למחשבון עצמאי + מחירון; מאמר לא הוסר |
| מחירון אתר ↔ מחשבון עלות | קישור לכלי; ללא redirect |
| מחשבוני פרסום ↔ Google Ads | פסקת כלים בעמוד שירות; ללא שינוי עיצוב |
| בדיקת אתר ↔ `/seo/` | CTA למרכז כלים מעמוד SEO; כלי נשאר בדיקה, שירות נשאר מסחרי |

אין הסרת embeds ממאמרים. אין שינוי canonical בין סוגי עמודים.

---

## 8. Schema

- JSON-LD תקין (`@graph`), ללא דירוגים מומצאים.  
- ItemList ב-hub: **9** פריטים (אומת).  
- BreadcrumbList: נתיבי **ציבור** ב-`absoluteUrl(path)`.  
- FAQPage: רק כשיש מערך FAQ ב-copy.  
- אין הבטחת Rich Results.

---

## 9. Sitemap

- **לא נוצרה מפת אתר חדשה.**  
- `sitemap-he.xml` / `sitemap-en.xml`: **ללא** `site-check-he`, **ללא** `site-check-sample`, **ללא** query.  
- 20 כתובות כלים ציבוריות — נשארו (אומת `/בדיקת-אתר/` ב-he sitemap).  
- `routable-path-index.json` עודכן ב-build; **אין** `site-check-he` באינדקס.

---

## 10. Build & QA

| שלב | תוצאה |
|-----|--------|
| `rm .next && npm run build` | PASS |
| `npm run typecheck` | PASS |
| `qa-public-tools-seo-smoke.mjs` @ 3477 | PASS (20 URLs) |
| `qa-pr81-final-verification.mjs` @ 3477 | PASS |
| Node בסביבה | v26.7.0 — **מחוץ ל-`engines` (`<26`) ב-package.json**; Vercel Preview build **SUCCESS** |

---

## 11. Preview Vercel

| פרויקט | סטטוס CI | קישור Preview |
|--------|----------|----------------|
| adwrks (ייצור) | Ready | https://adwrks-git-feat-public-tools-seo-aeo-optimization-adwrks.vercel.app |
| adwrks-wordpress-migration | Ready | https://adwrks-wordpress-migration-git-feat-public-tools-497c50-adwrks.vercel.app |

**בדיקה אוטומטית חיצונית:** BLOCKED (SSO). לבעלים לאמת ידנית אחרי התחברות:

- מרכז: `/כלי-בדיקה/`  
- בדיקת אתר: `/בדיקת-אתר/`  
- קמפיין: `/בדיקת-אתר/?focus=seo`  
- מחשבון: `/כלי-בדיקה/מחשבון-roi/`  
- Wave 2: `/כלי-בדיקה/בדיקת-תגי-מדידה/`  
- EN: `/en/tools/website-speed-test/`

---

## 12. חפיפה אפשרית עם PR #80

| קובץ | PR #81 | PR #80 | סיכון |
|------|--------|--------|--------|
| `middleware.ts` | כן | לא | נמוך |
| `site-check` public routes | כן | לא | נמוך |
| `SiteCheckTool.tsx` | H1 בלבד | לא | נמוך |
| `lib/site-check/report.ts` | לא | כן | בינוני במיזוג עתידי |
| `lib/tracking-tags/*` | לא | כן | בינוני |
| `routable-path-index.json` | כן | כן | **merge conflict צפוי** — לרוץ `generate-routable-path-index` אחרי מיזוג |

אין שינוי ב-PR #80 מתוך ענף זה.

---

## 13. GSC — רשימות (ללא בקשות אינדוקס)

**א. שונו מהותית:** `/בדיקת-אתר/` (מטא+H1 SSR), `/en/website-check/` (מטא), `/כלי-בדיקה/` (Schema ItemList), עמודי שירות/מאמרים עם קישורים חדשים, `/site-check-sample/` (noindex).

**ב. URL Inspection עדיפות גבוהה:** `/בדיקת-אתר/`, `?focus=seo`, `/en/website-check/`, `/כלי-בדיקה/`, `/site-check-sample/`.

**ג. אינדוקס אחרי merge (ידני):** hub, בדיקת אתר HE/EN, כלי מהירות, מחשבון ROI.

**ד. לא לשלוח לאינדוקס:** `/site-check-sample/*`, `/he/site-check-he/`, admin, API, preview.

---

## 14. GO / NO-GO למיזוג

| | |
|--|--|
| **GO (לאישור בעלים ב-Preview)** | תיקוני P0–P1 מיושמים; build+QA מקומי עבר; Vercel Ready; אין merge בוצע. |
| **תנאים לפני Production** | אימות ידני Preview (SSO); URL Inspection ב-GSC; וידוא Node ב-CI/Vercel בתוך `engines`. |

**NO-GO אוטומטי לפרודקשן** — לפי הנחייתכם: עצירה לאישור בעלים בלבד.