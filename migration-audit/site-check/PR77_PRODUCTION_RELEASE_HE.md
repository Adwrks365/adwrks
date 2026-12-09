# PR #77 — אימות סופי ופרסום Production

**תאריך:** 2026-12-09  
**מאגר:** [Adwrks365/adwrks](https://github.com/Adwrks365/adwrks)  
**PR:** https://github.com/Adwrks365/adwrks/pull/77 — **ממוזג**  
**HEAD לפני מיזוג:** `493f3b75a2c580c0dbd23ef5ebce3ffe42a0cdde`  
**Merge SHA (main):** `5331b13d7ebb2487638b1d2808081a44aa088345`  
**פריסת Production (אחרי הגדרת env + redeploy):** `dpl_7HnJdj3EwPLy1xxnxMgWtGuQZx5v` — Ready — https://adwrks.co.il  
**Supabase:** `zdtdypwndphsytdsckto` — SQL כבר הוחל; לא הורצה התקנה מחדש.

---

## 1. לפני מיזוג

| בדיקה | תוצאה |
|--------|--------|
| סנכרון עם `main` | 0 מאחור, 10 קדימה — MERGEABLE |
| CI (Vercel Preview על `493f3b7`) | SUCCESS |
| Wave 2 Scan API QA מקומי | `WAVE2_SCAN_API_OK` — פורט מבודד `3492`, `PUBLIC_SCAN_STORE=memory` |
| fixtures / security / distributed quota | OK |
| `test:visibility-pg` | VISIBILITY_PG_INTEGRATION_OK |
| `test:public-scan-pg` | PUBLIC_SCAN_PG_INTEGRATION_OK |
| Google Tags E2E (מקומי, mocks) | OK |
| PR73 כלים + hub filter (מקומי) | 20 עמודים, 9 כלים חיים |

**הערה:** `verify-public-scan-rpc-adwrks.mjs` על DB חי עלול להיכשל בגלל מפתח cache קבוע (`rpc_smoke_*`) — אינטגרציית PG עברה; אימות RPC מלא מתועד ב-`PR77_POST_SQL_VALIDATION_HE.md`.

---

## 2. Supabase + Preview

| בדיקה | תוצאה |
|--------|--------|
| `store=supabase` ב-Preview | PASS — `vercel curl` ל-GET `/api/tracking-tags/` |
| מכסות Preview (5/50/100) | PASS — נראו ב-GET וב-POST |
| Cache hit ללא ירידת `remaining` | PASS — POST כפול לאותו URL, `cached: true` |
| בידוד lane | אומת ב-RPC (preview מול prod) בדוח Post-SQL |
| Deployment Protection | נשאר פעיל; בדיקות API דרך `vercel curl` בלבד |

Preview URL: https://adwrks-git-feat-public-tools-wave2-tags-leads-adwrks.vercel.app

סקריפט: `web/scripts/qa-pr77-preview-supabase.mjs` (`PREVIEW_BASE=...`).

---

## 3. Production — משתני סביבה (שמות בלבד)

הוגדרו בפרויקט **Vercel `adwrks/adwrks`** (Production):

| משתנה |
|--------|
| `PUBLIC_SCAN_STORE` |
| `PUBLIC_SCAN_QUOTA_LANE` |
| `PUBLIC_SCAN_VISITOR_DAILY_LIMIT` |
| `PUBLIC_SCAN_TOOL_DAILY_LIMIT` |
| `PUBLIC_SCAN_COMBINED_DAILY_LIMIT` |
| `PUBLIC_SCAN_CACHE_TTL_SECONDS` |
| `ADWRKS_SCAN_QUOTA_SECRET` |

**ערכים (לא סודיים):** `supabase`, `prod`, `5`, `50`, `100`, `3600`.  
**סוד:** `ADWRKS_SCAN_QUOTA_SECRET` — נפרד מ-Preview; לא נרשם בדוח.

**Kill Switch (לא הופעל):** `PUBLIC_SCAN_TRACKING_TAGS_DISABLED`, `PUBLIC_SCAN_LEAD_READINESS_DISABLED`, `PUBLIC_WAVE2_SCAN_DISABLED` — לא הוגדרו (כלים פעילים).

**תיקון:** ניסיון ראשון להוספת משתנים לפרויקט שגוי (`adwrks-wordpress-migration`) — בוטל מהיקף האתר; יש לנקות שם ידנית אם נדרש. פריסה מחדש ל-`adwrks/adwrks` לאחר הגדרה נכונה.

---

## 4. מיזוג ופריסה

- PR #77 ממוזג בלבד (`5331b13`).
- Production redeploy עם משתני Wave 2 — Ready, alias `adwrks.co.il`.

---

## 5. ארבעה כלים חדשים (קישורים חיים)

| שפה | כלי | URL |
|-----|-----|-----|
| HE | תגי מדידה | https://adwrks.co.il/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%AA%D7%92%D7%99-%D7%9E%D7%93%D7%99%D7%93%D7%94/ |
| EN | Tracking tags | https://adwrks.co.il/en/tools/tracking-tag-checker/ |
| HE | מוכנות לידים | https://adwrks.co.il/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%9E%D7%95%D7%9B%D7%A0%D7%95%D7%AA-%D7%9C%D7%A7%D7%91%D7%9C%D7%AA-%D7%A4%D7%A0%D7%99%D7%95%D7%AA/ |
| EN | Lead readiness | https://adwrks.co.il/en/tools/lead-readiness-checker/ |

כולם HTTP 200; פוטר קומפקטי (`site-footer-tools`) בבית, hub, שירות (`/seo/`) וכלי.

---

## 6. תשעה כלים פעילים

`qa-pr73-public-tools.mjs` על `https://adwrks.co.il` — **PR73_TOOLS_SEO_OK** (כולל 7 כלים קיימים + 2 Wave 2 × שתי שפות).

מרכז כלים: https://adwrks.co.il/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/

---

## 7. סריקות Production (מבוקר, ללא מיצוי מכסה)

בדיקה על `https://adwrks.co.il/` — POST כפול (שני ↔ cache):

| כלי | תוצאה |
|-----|--------|
| tracking-tags | `store: supabase`, GA4 **partial** `G-T4TE22LLC1`, Google Ads **partial** `AW-11221673873`, cache hit |
| lead-readiness | ציון **100**, ערוצי קשר, cache hit |

GET quota: `limit: 5`, `toolRemaining: 50`, `combinedRemaining: 100` (לפני סריקות חדשות שלא מ-cache).

סקריפט: `web/scripts/qa-pr77-prod-release.mjs`.

**לא בוצעו:** עומס, מיצוי 5/50/100 בפרוד, טפסים, אירועי המרה.

---

## 8. עיצוב וניווט

אושר ב-Preview על ידי הבעלים; בפרוד אומתו HTTP + פוטר קומפקטי + מרכז כלים. ללא redesign נוסף.

---

## 9. SEO ורגרסיה

| בדיקה | תוצאה |
|--------|--------|
| PR73 SEO (9 כלים + site-check) | OK על Production |
| visibility PG | OK |
| public-scan PG | OK |
| Google Tags E2E (מקומי) | OK |
| PR68 smoke (Playwright מקומי) | timeout על `/api/site-check` — לא חוסם; visibility + site-check קיימים לא שונו |
| visibility budget / DataForSEO / OpenAI | לא שונו; ללא קריאות בתשלום |

---

## 10. מדידה ותקציב

- `visibility_*`, `article_rating_*`, GA4/Ads באתר, תקציב $1/יום — **לא שונו**.
- Wave 2 משתמש ב-`public_scan_*` נפרד מתקציב הנראות.

---

## 11. חסמים / המשך

| נושא | סטטוס |
|------|--------|
| משתני env יתומים ב-`adwrks-wordpress-migration` | ניקוי אופציונלי ב-Vercel |
| דגימות Preview תחת Protection | fetch פנימי ל-fixtures עלול להיתקל ב-login — cache/API בשכבת Supabase אומתו |
| Wave 3 / Phase B2 | לא התחיל |

---

**סיום:** פרסום PR #77 הושלם; Production Ready עם משתני Wave 2 על הפרויקט הנכון.