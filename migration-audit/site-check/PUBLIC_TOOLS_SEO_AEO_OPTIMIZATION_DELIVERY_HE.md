# מסירה — יישום SEO ו-AEO לכלים הציבוריים (P0–P1)

**ענף:** `feat/public-tools-seo-aeo-optimization`  
**Commit SHA:** `3ec9e94`  
**Pull Request:** https://github.com/Adwrks365/adwrks/pull/81  
**Preview:** יופעל ב-Vercel לאחר push לענף (ללא merge ל-production).  
**תאריך מסירה:** 11.12.2026

---

## 1. PR ו-Commit SHA

ראו שורות העליונות — מתעדכן אוטומטית ב-push.

---

## 2. Preview Ready

לאחר push: בדקו ב-Vercel את deployment לענף `feat/public-tools-seo-aeo-optimization`.  
בדיקות מקומיות ב-`next start`: `BASE=http://127.0.0.1:3460 node scripts/qa-public-tools-seo-smoke.mjs` — **עבר**.

---

## 3. טבלת ביטויי יעד (20 עמודים)

**הערה:** לא בוצעו קריאות DataForSEO / GSC בתשלום. עמודת «חשיפות בפועל» = לא נמדד בסביבה זו; מומלץ לאמת ב-Search Console אחרי פרסום.

| עמוד (HE) | עמוד (EN) | ביטוי מרכזי מומלץ | משניים / כוונה | חשיפות בפועל (GSC) |
|-----------|-----------|-------------------|----------------|---------------------|
| מרכז כלים | /en/tools/ | כלי בדיקה ומחשבונים שיווק דיגיטלי | מרכז כלים חינם, כלי SEO | לא נמדד |
| בדיקת אתר | website check | בדיקת אתר בחינם / free site check | מיקום בגוגל, נראות AI, SEO | לא נמדד |
| בדיקת מהירות (כלי) | website speed test | בדיקת מהירות אתר (כלי) | PageSpeed, Core Web Vitals | לא נמדד |
| מחשבון ROI | ROI calculator | מחשבון ROI לפרסום | תכנון תקציב, החזר השקעה | לא נמדד |
| מחשבון עלות אתר | website cost calculator | מחשבון עלות בניית אתר | אומדן מחיר אתר | לא נמדד |
| מחשבון ROAS | ROAS calculator | מחשבון ROAS | יחס הכנסה להוצאה בפרסום | לא נמדד |
| מחשבון CPL | CPL calculator | מחשבון עלות ליד | עלות ליד בקמפיין | לא נמדד |
| מחשבון תקציב | ad budget calculator | מחשבון תקציב פרסום | תקציב מדיה חודשי | לא נמדד |
| בדיקת תגי מדידה | tracking tag checker | בדיקת תגי מדידה | GA4, GTM, Meta pixel | לא נמדד |
| בדיקת מוכנות לידים | lead readiness check | בדיקת מוכנות לקבלת פניות | טופס, חיוג, המרות | לא נמדד |

כל שורה מייצגת זוג HE+EN (20 URLs). המאמרים `/בדיקת-מהירות-אתר/`, `/עלות-קידום-אתר/`, מחירון וכו' נשארים בכוונת «מדריך / מסחרי» — לא כלי.

---

## 4. כותרות ומטא — לפני ואחרי (שינויים בפועל)

| URL | שדה | לפני | אחרי |
|-----|-----|------|------|
| `/en/website-check/` | Title | נחתך ב-`…` (אורך מעל clamp) | `Free site check — Google, SEO & AI visibility \| ADWRKS` |
| `/en/website-check/` | Description | נחתך | ניסוח קצר מלא ב-`copy.ts` (ללא שינוי מנגנון clamp גלובלי) |
| `/בדיקת-אתר/?focus=seo` | H1 (SSR) | לקוח בלבד (`useSearchParams`) | `בדיקת SEO ומיקום האתר בגוגל וב-AI` ב-HTML ראשוני |
| שאר 18 URLs כלים | Title/Description | ללא שינוי מבני ב-PR | נשמרו; אומתו ב-smoke |

עברית לבדיקת אתר: מטא נשארו כפי שאושרו ב-audit (תקינים).

---

## 5. תיקוני SEO ו-AEO

**P0**

- `/site-check-sample/` — `noindex,nofollow` במטא וב-`X-Robots-Tag`, `Cache-Control: private, no-store`; **לא** במפת אתר; ללא חסימת גישה בפרודקשן (תוכן פיקסטורה פנימי).
- `/בדיקת-אתר/?focus=seo` — canonical לבסיס; **ללא** noindex; נתיב ייעודי דינמי + rewrite מ-middleware; טופס/מעקב ללא שינוי עיצוב LP.
- `/en/website-check/` — תיקון חיתוך מטא (ראו טבלה).

**P1**

- Schema: `BreadcrumbList`, `WebPage`, `SoftwareApplication`, `FAQPage` (כשיש FAQ), `ItemList` במרכז הכלים (9 כלים חיים).
- הפרדת קניבליזציה: קישורים ממאמרים/שירותים ל**כלי** (URL כלי), לא החלפת canonical/redirect בין מאמר לכלי.
- תשובות FAQ מעודכנות במרכז הכלים לתיאור 9 כלים.

---

## 6. קישורים פנימיים שנוספו/עודכנו

- **מרכז שירותים (HE/EN):** קישור למרכז כלים + כלי מהירות → URL כלי.
- **קידום אתרים (SEO):** CTA למרכז כלים.
- **Google Ads:** פסקת כלים (ROI, תקציב, ROAS, CPL).
- **בניית אתרים:** קישורים לכלי עלות ולבדיקת נראות.
- **מחירון:** קישור משני למחשבון ROI העצמאי.
- **מאמרים (batch16–20, cluster wave1):** הפרדה מאמר מהירות ↔ כלי מהירות; ROI/עלות אתר ↔ מחשבונים.
- **תוכן שיווקי בדיקת אתר:** קישורי מהירות → נתיב כלי.

ללא הוספה המונית; ללא שינוי עיצוב עמודי שירות.

---

## 7. סטטוס Sitemap

- כל **20** עמודי הכלים נשארים ב-`sitemap-he.xml` / `sitemap-en.xml` (אומת בבנייה הקיימת).
- `/site-check-sample/` — **לא** כלול.
- אין `?focus=seo` במפה; canonical תואם לכתובת במפה.
- **lastmod אמיתי:** לא יושם בגלובלי — מומלץ כפרויקט נפרד (ראו הנחיית audit).

---

## 8. תוצאות QA

| בדיקה | תוצאה |
|--------|--------|
| 20 URLs — HTTP 200 | עבר (smoke מקומי) |
| Meta Title / Description / H1 / Canonical | עבר |
| `focus=seo` H1 SSR | עבר |
| site-check-sample noindex | עבר |
| `npm run build` | עבר |
| `qa-public-tools-seo-smoke.mjs` | עבר |
| 9 כלים פונקציונליים | לא נגעו במנועי סריקה; APIs ללא שינוי |

פרודקשן / Preview: לאימות חוזר על hostname פרודקשן (robots ב-loopback מדולל ב-smoke).

---

## 9. עמודים/קבצים ששונו (עיקריים)

- Routing: `middleware.ts`, `[locale]/site-check-he/`, `[locale]/website-check/`, `_site-check/site-check-route.tsx`, `[[...slug]]/page.tsx`
- Fixture: `site-check-sample/**`, `fixture-html.ts`, `fixture-response.ts`
- Schema: `lib/tools/schema.ts`
- Copy: `site-check/copy.ts`, hub/service/pricing/article content
- QA: `scripts/qa-public-tools-seo-smoke.mjs`

---

## 10. Google Search Console — רשימת פעולה לבעלים

**אינדוקס — סטטוס לא ידוע (GSC לא הורץ).**

### כל 20 כתובות הכלים

1. https://adwrks.co.il/כלי-בדיקה/  
2. https://adwrks.co.il/בדיקת-אתר/  
3. https://adwrks.co.il/כלי-בדיקה/בדיקת-מהירות-אתר/  
4. https://adwrks.co.il/כלי-בדיקה/מחשבון-roi/  
5. https://adwrks.co.il/כלי-בדיקה/מחשבון-עלות-בניית-אתר/  
6. https://adwrks.co.il/כלי-בדיקה/מחשבון-roas/  
7. https://adwrks.co.il/כלי-בדיקה/מחשבון-עלות-ליד/  
8. https://adwrks.co.il/כלי-בדיקה/מחשבון-תקציב-פרסום/  
9. https://adwrks.co.il/כלי-בדיקה/בדיקת-תגי-מדידה/  
10. https://adwrks.co.il/כלי-בדיקה/בדיקת-מוכנות-לקבלת-פניות/  
11. https://adwrks.co.il/en/tools/  
12. https://adwrks.co.il/en/website-check/  
13. https://adwrks.co.il/en/tools/website-speed-test/  
14. https://adwrks.co.il/en/tools/roi-calculator/  
15. https://adwrks.co.il/en/tools/website-cost-calculator/  
16. https://adwrks.co.il/en/tools/roas-calculator/  
17. https://adwrks.co.il/en/tools/cpl-calculator/  
18. https://adwrks.co.il/en/tools/advertising-budget-calculator/  
19. https://adwrks.co.il/en/tools/tracking-tag-checker/  
20. https://adwrks.co.il/en/tools/lead-readiness-checker/  

### עדיפות גבוהה ל-URL Inspection (אחרי merge)

- `/בדיקת-אתר/` ו-`/בדיקת-אתר/?focus=seo` (אימות H1 + canonical בסיס)  
- `/en/website-check/` (מטא EN)  
- `/כלי-בדיקה/` (ItemList)  
- `/site-check-sample/` (אימות noindex / הסרה מהאינדקס אם הופיע)

### המלצה לבקשת אינדוקס לאחר פרסום (ידני בלבד)

מרכז כלים, בדיקת אתר HE/EN, כלי מהירות, מחשבון ROI — אין לבצע מתוך CI/סוכן.

---

**מגבלות שנשמרו:** ללא שינוי PR #80, admin, מנועי סריקה, GA4/Google Ads, merge ל-production, או בקשות אינדוקס אוטומטיות.