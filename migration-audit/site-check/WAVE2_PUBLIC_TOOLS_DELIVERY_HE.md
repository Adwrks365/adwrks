# Wave 2 — כלי בדיקה ציבוריים (תגי מדידה + מוכנות לפניות)

**ענף:** `feat/public-tools-wave2-tags-leads`  
**Baseline:** `3c4fc3e058186f2592040cc9b7b6a2cddd97994b` (main)  
**סטטוס:** מוכן לבדיקה — **ללא merge לפרודקשן**

## עמודים חדשים (4 URLs)

| עברית | אנגלית |
|--------|--------|
| `/כלי-בדיקה/בדיקת-תגי-מדידה/` | `/en/tools/tracking-tag-checker/` |
| `/כלי-בדיקה/בדיקת-מוכנות-לקבלת-פניות/` | `/en/tools/lead-readiness-checker/` |

מרכז הכלים: **9 כרטיסים live** (נראות, מהירות, ROI, 4 מחשבונים Wave 1, 2 סריקות Wave 2).

## מבנה מנועי

```mermaid
flowchart LR
  UI[TrackingTagsTool / LeadReadinessTool]
  API["/api/tracking-tags | /api/lead-readiness"]
  QS[daily-quota + scan-cache]
  FP[fetchPublicHtml + SSRF]
  subgraph tracking
    TD[analyzeTrackingTagsHtml]
  end
  subgraph leads
    PP[parsePageHtml]
    CS[contact-signals + site-kind]
    SC[score + findings]
  end
  UI --> API --> QS --> FP
  FP --> TD
  FP --> PP --> CS --> SC
```

## רכיבים שמוחזרו (לא מנוע סריקה חדש)

| קיים | שימוש ב-Wave 2 |
|------|----------------|
| `fetchPublicHtml` | שליפת HTML + הגנות redirect/גודל/z timeout |
| `normalizePageSpeedTargetUrl` | נרמול URL + SSRF + fixtures תחת `/site-check-sample/` |
| `parsePageHtml` | מוכנות לפניות (טפסים, קישורים, CTA) |
| `contact-signals` / `detectSiteKindFromSignals` | סוג אתר + ערוצי פנייה |
| `SiteCheckTool` / עיצוב | השראה ל-`Wave2ScanToolPage` + `wave2-scan-tool.css` |
| `catalog.ts` / hub / nav / footer | 9 כלים דינמיים |

מודולים חדשים (לשימוש עתידי בבדיקה מקצועית): `web/src/lib/tracking-tags/*`, `web/src/lib/lead-readiness/*`, `web/src/lib/public-scan/*`.

## מערכות מדידה (זיהוי סטטי)

GA4, GTM, Google Ads, Meta Pixel, TikTok Pixel, Microsoft Clarity, Microsoft UET, LinkedIn Insight Tag, Hotjar (ככל שניתן), סימני CMP, Insytix (חתימה בלבד — ללא DB).

**סטטוסים:** `detected` | `partial` | `not_found` | `unverified`  
**מגבלות:** אין הרצת JS; אין טענה ש-GTM = GA4/Ads פעילים; אין אימות המרות; consent / GTM / server-side עלולים להסתיר תגים.

**עתיד:** בדיקת runtime בדפדפן מבודד מתועדת כאפשרות — לא מופעלת ב-Wave 2.

## מוכנות לפניות

- עד 3 עמודים, עד 5 fetches, סוג אתר (תדמית / שירותים / נחיתה / חנות / כללי).
- ערוצים: tel, WhatsApp, email, טופס, עמוד יצירת קשר, CTA, נתיב רכישה (חנות).
- ציון 0–100 עם משקלים שונים לחנות מול אתר שירותים (ראו `SCORE_FORMULA_*` ב-`score.ts`).
- אין שליחת טפסים; אין תוצאה שלילית לבדיקה שלא בוצעה.

## מכסות ו-cache (`WAVE2_SCAN_LIMITS`)

| פרמטר | ערך |
|--------|-----|
| עמודים לסריקה | 3 |
| בקשות HTTP | 5 |
| תקציב זמן | 18 שניות |
| מכסה יומית לכלי (מבקר) | 10 |
| Cache | 10 דקות, 400 רשומות — פגיעה לא צורכת מכסה |
| עלות API בתשלום | אין (DataForSEO/OpenAI/Scrapingdog) |

תקציב נראות $1 / PR #71 — **לא שונה**.

## Fixtures QA

`/site-check-sample/wave2/{ga4-only,gtm-only,meta-only,no-tags,lead-landing,lead-store}`

## בדיקות מקומיות (לאחר `npm run build` + `PORT=3461 npm run start`)

```bash
cd web
npx --yes tsx --test src/lib/tracking-tags/detect.test.ts src/lib/lead-readiness/score.test.ts src/lib/tools/catalog.test.ts
npm run typecheck && npm run build
QA_BASE_URL=http://127.0.0.1:3461 node scripts/qa-pr73-public-tools.mjs
QA_BASE_URL=http://127.0.0.1:3461 node scripts/qa-wave2-scan-api.mjs
QA_BASE_URL=http://127.0.0.1:3461 npx tsx scripts/qa-pr73-hub-filter.mjs
```

| בדיקה | תוצאה (מקומי) |
|--------|----------------|
| Unit | 7/7 pass |
| typecheck / build | pass |
| qa-pr73-public-tools (20 URLs, 9 כרטיסים במרכז) | PR73_TOOLS_SEO_OK |
| qa-wave2-scan-api (fixtures + metadata SSRF) | WAVE2_SCAN_API_OK |
| hub filter (9 live) | PR73_HUB_FILTER_OK |

**טרם אוטומטי ב-CI על ענף זה:** Console QA מלא, Google Tags E2E, PR68 smoke, visibility budget regression, ויזואלי 1440→390 — להריץ על Preview Vercel.

## צילומי מסך

לאחר פריסת Preview — מרכז 9 כרטיסים; ארבעת עמודי הכלים; תוצאות לפני/אחרי סריקה; דסקטופ + מובייל.

## חסמים

- Merge לפרודקשן, SQL, שינוי תקציבים/API, Scrapingdog, headless browser בתשלום, שליחת פניות אמיתיות.

## PR / Preview / SHA

- **Commit:** `f50ff18`
- **PR:** _(לאחר push)_
- **Preview:** Vercel על `feat/public-tools-wave2-tags-leads`