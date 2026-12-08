# PR #73 — דוח QA לפני פרסום מרכז הכלים

**PR:** https://github.com/Adwrks365/adwrks/pull/73  
**Branch:** `feat/phase-b1-public-tools-hub`  
**Commit:** _(לאחר push סופי)_  
**Baseline:** `ca857fb`  
**Preview (ישיר):** https://adwrks-git-feat-phase-b1-public-tools-hub-adwrks.vercel.app  
**Vercel deployment:** https://vercel.com/adwrks/adwrks/7RrJSvMm4kZ6E8H78bgFmQpSe2xW  
**GitHub Actions / Checks:** Vercel — SUCCESS על הקומיט הקודם; אין workflow נפרד ב-repo מלבד `visibility-budget-pg.yml`.

---

## 1. עצמאות PR #73 (אימות)

| נושא | סטטוס |
|------|--------|
| SQL / Supabase | **לא** ב-diff |
| `/admin` | **לא** |
| `POST /api/contact/` | **לא** שונה |
| `@supabase/*` ב-`package.json` | **לא** |
| תלות ב-#74 | **לא** |
| env ניהול | **לא** נדרש |

---

## 2. תיקון קריטי — middleware 500 (חדש ב-QA)

**בעיה:** מעגל ייבוא `tools/paths` → `content/paths` → `site` → `catalog` גרם ל-`ReferenceError` ב-middleware (edge) ו-500 על כל העמודים.  
**תיקון:**  
- `tools/paths.ts` — נרמול מקומי ללא `content/paths`.  
- `site.ts` — `toolGroups` נטען ב-`getSiteConfig` (lazy), לא בטעינת מודול.

---

## 3. Build ו-NODE_ENV

| בדיקה | תוצאה |
|--------|--------|
| `npm run typecheck` | pass |
| `npm run build` | pass (רק כש-`NODE_ENV` **אינו** `development`) |
| `engines.node` | `>=20.9.0 <26` — תואם Vercel 20.x |
| `global-error.tsx` | מסך שגיאה מינימלי; **לא** מחליף דפי שגיאה באפליקציה עד שגיאה אמיתית; Build עובר גם בלעדיו כש-NODE_ENV תקין |

**שורש כשל Build המקורי:** `NODE_ENV=development` בסביבת הפיתוח בזמן `next build` → React כפול → `useContext` null ב-`/_global-error`.

---

## 4. QA אוטומטי

| בדיקה | תוצאה | הערות |
|--------|--------|--------|
| Unit ROI | pass | `tsx --test` roi-calculator |
| Unit catalog | pass | 3 live tools, 3 קטגוריות עם פריט אחד כל אחת |
| `audit:visibility-sql` | pass | ללא שינוי קבצי תקציב |
| `qa-pr73-public-tools.mjs` | pass | 6 עמודי כלים + site-check 200, H1, canonical, hreflang |
| `qa-google-tags-queue.mts` | pass | mock |
| PR68 site-check smoke | pass | `QA_BASE_URL=127.0.0.1:3458`, intercept בלבד |
| Google Tags E2E | **חסום מקומית** | localhost ללא `data-google-tags` (indexing כבוי) — להריץ על Preview עם `VERCEL_ENV=production` |
| PG integration | **דילוג** | `VISIBILITY_PG_TEST_URL` לא הוגדר |
| Visibility Budget QA | **דילוג** | דורש Supabase CLI + env Preview |
| Vercel build | SUCCESS | PR #73 |

---

## 5. SEO — שש עמודים חדשים

אומת מקומית (`qa-pr73-public-tools.mjs`): HTTP 200, H1 יחיד, canonical `adwrks.co.il`, `hrefLang` he-IL/en, RTL/LTR, רכיבי ROI/PageSpeed/hub.

Sitemap: `toolsSitemapPaths` ב-`lib/sitemap/build.ts`.

---

## 6. PageSpeed / ROI

- **אותו רכיב** במאמר ובעמוד העצמאי (`PageSpeedInsightsTool`, `RoiCalculator`).
- **API:** `/api/pagespeed/` — מכסה יומית משותפת (`daily-limit`), לא הוגדלה.
- **ROI:** `calculateRoi` — ROI% = (profit/adSpend)×100; ROAS% = (revenue/adSpend)×100; קלט לא חוקי → `null` (ללא תוצאות).

---

## 7. בדיקת אתר קיים

`/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`, `/en/website-check/` — 200 ב-smoke; ללא שינוי קוד site-check ב-PR זה.

---

## 8. צילומי מסך

נשמרו ב-repo: `migration-audit/site-check/pr73-screenshots/` (hub HE/EN, mobile, speed, ROI, mega-menu).  
Preview מלא (עם Deployment Protection): קישור למעלה.

---

## 9. המלצה

**מומלץ למיזוג #73 לפרודקשן** לאחר אישור בעלים על Preview (ויזואלי + mega menu).  
**לא** למזג עדיין — ממתין לאישור מפורש.

**חסמים:** Tags E2E ו-Budget QA על Preview עם env; PG integration ב-CI נפרד.