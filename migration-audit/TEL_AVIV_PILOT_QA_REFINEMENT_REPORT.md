# דוח QA — ריפיינמנט פיילוט תל אביב (PR #29)

**תאריך:** 2026-12-02  
**ענף:** `feat/tel-aviv-location-pilot-seo`  
**סטטוס:** מוכן ל-Preview — **ללא מיזוג לפרודקשן**

---

## השוואה מספרית (לפני → אחרי)

| מדד | לפני (QA ראשון) | אחרי (ריפיינמנט) |
|-----|------------------|-------------------|
| אורך טקסט גלוי (תווים) | 7,993 | 6,350 (**−20.6%**) |
| סה״כ H2 בעמוד (כולל footer) | 21 | 18 |
| **H2 תוכן מרכזי** (ללא footer/cookie) | 14 | **11** |
| מופעים «שיווק דיגיטלי» | 19 | 13 |
| מופעים «תל אביב» | 18 | 15 |
| מופעים «מחירים תחרותיים» | 3 | 1 |
| מקטעי Section ראשיים | ~14 | **11** (+ trust bar + hero) |
| FAQ ב-schema | 10 | 10 (תשובות מקוצרות) |
| Breadcrumb JSON-LD פריט 3 | חברה לשיווק… (לא תואם H1) | **= H1 הפיילוט** |
| breadcrumb גלוי לגולש | לא היה | **נוסף** (תואם JSON-LD) |

---

## Lighthouse SEO — ניתוח מפורט (ציון 61 ב-localhost)

הרצה על `http://localhost:3456/סוכנות-שיווק-דיגיטלי-בתל-אביב/`:

| Audit שנכשל | סיבה מדידה |
|-------------|-----------|
| **Page is blocked from indexing** | `stagingRobots()` → `<meta name="robots" content="noindex,nofollow">` כי `isPreviewOrNonProductionDeployment()` true; ובנוסף middleware `X-Robots-Tag: noindex, nofollow` על non-prod host (`web/src/middleware.ts`, `web/src/lib/indexing.ts`). |
| **Document does not have a valid rel=canonical** | הקישור הקנוני תמיד `https://adwrks.co.il/...` (`buildAreaMetadata`) בעוד ש-URL הנבדק הוא `localhost:3456` — Lighthouse דורש התאמה בין document URL ל-canonical. |

**מסקנה:** ציון 61 **אינו** רגרסיית תוכן SEO של העמוד; הוא צפוי ב-localhost וב-Vercel Preview. על **פרודקשן** (host `adwrks.co.il`, `VERCEL_ENV=production`) — indexability ו-canonical יתיישרו; לאחר מיזוג מומלץ Lighthouse מול URL חי.

| | Desktop | Mobile |
|---|---------|--------|
| Performance | 100 | 100 |
| Accessibility | 97 | 97 |
| Best practices | 100 | 100 |
| SEO (localhost) | 61 | 61 |

קבצים: `migration-audit/tel-aviv-pilot-qa/lighthouse-pilot-refined-*.json`

---

## צילומי מסך (מעודכנים)

| | קובץ |
|---|------|
| Desktop 1440 | `migration-audit/tel-aviv-pilot-qa/tel-aviv-pilot-desktop-1440.png` |
| Mobile 390 | `migration-audit/tel-aviv-pilot-qa/tel-aviv-pilot-mobile-390.png` |

---

## Preview

[https://adwrks-git-feat-tel-aviv-location-pilot-seo-adwrks.vercel.app/סוכנות-שיווק-דיגיטלי-בתל-אביב/](https://adwrks-git-feat-tel-aviv-location-pilot-seo-adwrks.vercel.app/%D7%A1%D7%95%D7%9B%D7%A0%D7%95%D7%AA-%D7%A9%D7%99%D7%95%D7%95%D7%A7-%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C%D7%99-%D7%91%D7%AA%D7%9C-%D7%90%D7%91%D7%99%D7%91/)

*(Deployment Protection — התחברות Vercel לאישור ידני.)*

---

## בדיקות שעברו

- `npm run build` — הצלחה (SSG `[[...slug]]`)
- קישורים פנימיים — כולם 200 (ראה `qa-report.json`)
- רגרסיה: חיפה, ירושלים, כרמיאל — ללא layout פיילוט
- Canonical / metadata / prerender — ללא שינוי URL; meta מעודכן בפיילוט בלבד
- 6 כרטיסי שירות + קישורים לעמודי שירות — נשמרו
- טופס — לא נשלחו לידים ב-QA אוטומטי

---

## קבצים ששונו

| קובץ | שינוי |
|------|--------|
| `web/src/lib/pages/locations/pilot/tel-aviv-pilot-he.ts` | איחוד תוכן, קיצור, FAQ, הפרדה agency/local |
| `web/src/lib/pages/locations/pilot/tel-aviv-pilot-schema.ts` | breadcrumb = `TEL_AVIV_PILOT_HERO.h1` |
| `web/src/components/locations/pilot/TelAvivPilotLandingPage.tsx` | מבנה סופי, breadcrumb גלוי, פחות CTAs |
| `web/src/app/globals.css` | סגנונות breadcrumb + local examples |
| `migration-audit/TEL_AVIV_PILOT_QA_REFINEMENT_REPORT.md` | דוח זה |

---

## לא בוצע

- מיזוג / deploy לפרודקשן  
- ביטול הגנת Vercel  
- שינוי עמודים/שירותים/API אחרים