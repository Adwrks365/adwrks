# Phase B1 — דוח מסירה (כלים ציבוריים + תשתית ניהול)

**Baseline פרודקשן (PR #71):** `ca857fb26b9f57f70c1c37504f9d159b5275e550`  
**ענף:** `feat/phase-b1-tools-admin-hub`  
**PR:** https://github.com/Adwrks365/adwrks/pull/72  
**Commit:** `8145ce7` (ענף `feat/phase-b1-tools-admin-hub`)  
**פרודקשן:** לא מוזג · לא נפרס · SQL לא הוחל

---

## 1. מיפוי כלים ומחשבונים

ראו טבלה מלאה ב-`EXISTING_TOOLS_CAPABILITY_MAP.md` (עודכן).

**פעילים במרכז ובתפריט (B1):**

| כלי | HE | EN |
|-----|----|----|
| מרכז כלים | `/כלי-בדיקה/` | `/en/tools/` |
| בדיקת אתר ונראות (קיים) | `/בדיקת-אתר/` | `/en/website-check/` |
| מהירות אתר | `/כלי-בדיקה/בדיקת-מהירות-אתר/` | `/en/tools/website-speed-test/` |
| מחשבון ROI | `/כלי-בדיקה/מחשבון-roi/` | `/en/tools/roi-calculator/` |

**נשארים במאמרים בלבד (כתובות ללא שינוי):**  
`/בדיקת-מהירות-אתר/`, `/מחשבון-roi-מעודכן-2026/`, `/en/website-speed-test/`, `/en/roi-calculator-2026/`.

**רכיבים ממוחזרים:** `PageSpeedInsightsTool`, `RoiCalculator`, `SiteCheckTool` (קישור למסלול הקיים).

**לא ב-B1:** מחשבון מחירון אתר (`PricingCalculator`), check-fit, כלי SERP/AI ציבורי חדש בתשלום.

---

## 2. מבנה תפריט «כלי בדיקה»

Mega menu (דסקטופ) + קבוצות במובייל — שלוש קטגוריות, **רק 3 כלים פעילים**:

- **א — קידום ונראות:** בדיקת אתר ונראות בלבד  
- **ב — אתרים והמרות:** בדיקת מהירות בלבד  
- **ג — מחשבונים:** מחשבון ROI בלבד  
- תחתית: קישור למרכז `/כלי-בדיקה/` או `/en/tools/`

קוד: `web/src/lib/tools/catalog.ts`, `web/src/lib/site.ts`, `SiteHeader.tsx`.

---

## 3. SEO / טכני

- Canonical, hreflang: `lib/i18n/alternates.ts` + `toolsAlternatePaths`
- Sitemap: `lib/sitemap/build.ts` → `toolsSitemapPaths`
- Breadcrumbs + JSON-LD: `ToolBreadcrumbs.tsx`, `lib/tools/schema.ts`
- אינדקס ניתוב: `routable-path-index.json` (287 נתיבים, כולל 6 נתיבי כלים)
- `/admin/*`: `X-Robots-Tag: noindex`, `Cache-Control: no-store`

---

## 4. מערכת ניהול `/admin/`

| מסלול | תיאור |
|--------|--------|
| `/admin/login/` | התחברות Supabase — ללא רישום ציבורי |
| `/admin/` | סקירה (מחובר) |
| `/admin/leads/` | רשימת לידים (DB אופציונלי) |
| `/admin/pro-audit/` | Placeholder — B2, Admin בלבד |
| `/admin/history/`, `/reports/`, `/usage/`, `/settings/` | Placeholder מסומן |

**Auth:** `agency_admin_profiles` (admin / manager). API מוגן ב-`getAgencySession`.  
**לידים:** לאחר שליחת מייל מוצלחת ב-`POST /api/contact/` — `persistAgencyLeadIfEnabled` (fail-open).  
**Env (Preview בלבד, לא פרודקשן):**

- `SUPABASE_URL` — פרויקט `zdtdypwndphsytdsckto` בלבד  
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`  
- `SUPABASE_SERVICE_ROLE_KEY` — שרת בלבד, לשמירת לידים  
- `AGENCY_LEADS_STORE=supabase` — להפעלת שמירה  

**מנהל ראשון:** Supabase Dashboard → invite user → INSERT ל-`agency_admin_profiles` (ראה הערה ב-SQL). **לא נוצר חשבון אמיתי ב-B1.**

---

## 5. מסד נתונים (הצעה בלבד)

קובץ: `web/supabase/agency-admin-phase-b1.sql`

- `agency_admin_profiles`, `agency_leads`, `agency_check_runs`  
- RLS: admin מלא; manager קריאה; אין גישת anon  
- **לא נוגע** ב-`visibility_*`, `article_rating_*`

---

## 6. תקציב ומגבלות (אימות)

- לוגיקת PR #71 לא שונתה בקוד תקציב הנראות.
- אין הפעלת lane `professional` או קריאות DataForSEO בתשלום.
- Scrapingdog ללא שינוי (לא פעיל).
- GA / תגי המרה / קמפיינים — ללא שינוי.

---

## 7. QA (מקומי)

| בדיקה | תוצאה |
|--------|--------|
| `npm run typecheck` | **עבר** |
| `npm run build` | **נכשל מקומית** על prerender `/_global-error` (`useContext` null) — Node 26.7; יש לאמת ב-CI/Vercel Preview |
| `node --test` (יחידה) | דורש סביבת TS כמו ב-CI; נוספו `roi-calculator.test.ts`, `catalog.test.ts`, `lead-from-contact.test.ts` |
| PG integration / PR68 smoke / Google Tags / Visibility Budget QA | **לא הורצו מקומית** — להריץ על Preview לאחר PR |

**מומלץ לבעלים:** בדיקת מאמרי מהירות/ROI (embed), עמודי כלים חדשים, תפריט RTL/LTR, `/admin` ללא התחברות → redirect, Manager ללא PATCH ליד.

---

## 8. Preview וצילומי מסך

- **קישור Preview:** יופיע ב-PR לאחר push ל-Vercel.  
- צילומי מסך (דסקטופ/מובייל): מרכז כלים, עמוד מהירות, ROI, `/admin/login`, `/admin/leads` — לבצע על Preview ולצרף ל-PR.

---

## 9. פערים והמשך B2

1. החלת SQL מאושרת + מנהל ראשון.  
2. בדיקה מקצועית, אומדן עלות, תקציב `professional`.  
3. שאר פריטי התפריט (מתוכננים בלבד).  
4. PDF, backlinks ציבורי, מחקר מילות מפתח — לפי שלבי B3–B5 / C.

---

## 10. החלטת מיזוג

**עצירה לאישור בעלים** — אין merge לפרודקשן, אין deployment prod, אין SQL בפרודקשן.