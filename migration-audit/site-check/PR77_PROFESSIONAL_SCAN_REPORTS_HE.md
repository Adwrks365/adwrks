# PR #77 — דוחות סריקה מקצועיים ושיפור דיוק (Wave 2)

**סטטוס:** מוכן לביקורת — **לא למיזוג** ללא אישור בעל האתר.  
**Branch:** `feat/public-tools-wave2-tags-leads`  
**Commit:** *(יעודכן לאחר push)*

## סיכום ביצוע

| נושא | תוצאה |
|------|--------|
| UI משותף לדוחות סריקה | `ScanReportShell` + `wave2-scan-tool.css`, כלי תגים ומוכנות לפניות |
| 11 מערכות תגים | כרטיסים מלאים + ניסוחי סטטוס מוסכמים |
| זיהוי GA4 / Google Ads ב-ADWRKS | **חלקי** עם מזהים `G-T4TE22LLC1`, `AW-11221673873` מבאנדל Next.js |
| ציון מוכנות 92 / 100 | מפורט למטה |
| כפילות חוזקות↔המלצות | הוסר `topImprovements`; המלצות נגזרות מממצאים |
| תוכן SEO/AEO | FAQ 8 שאלות, מגבלות בשפה אנושית, יתרונות, פירוש תוצאות |
| מרכז כלים | סדר קטלוג: 4 בדיקות ואז 5 מחשבונים (ללא redesign) |

## שורש בעיית זיהוי Google (ADWRKS)

1. **HTML ראשוני:** אין `G-T4TE22LLC1` / `AW-11221673873` ב-SSR — רכיב `GoogleTags` טוען gtag **בצד לקוח** (דחוי).
2. **מזהים בפרויקט:** מופיעים ב-`/_next/static/immutable/chunks/09_s7f7yrd9wr.js` (ובאנדלים נוספים שנמשכו).
3. **תקלה שתוקנה:** משיכת `.js` השתמשה ב-`fetchPublicHtml` שדוחה `application/javascript` → קורפוס ריק.
4. **שיפור כללי (ללא חריגות דומיין):** משיכת עד 6 באנדלים מאותו מקור, תעדוף ללא turbopack, הצגה כ-**«זוהו סימנים»** + מזהה — לא «זוהתה בקוד» ולא אימות שליחה.
5. **מגבלה שנותרת:** אין דפדפן headless ציבורי — תגים שאינם ב-HTML ובאנדלים שנמשכו לא יופיעו.

## אימות תגי Google — ADWRKS (לאחר שיפור)

| מערכת | לפני (Preview) | אחרי (סריקה ישירה) |
|--------|----------------|---------------------|
| GA4 | לא זוהה | חלקי — `G-T4TE22LLC1` |
| Google Ads | לא זוהה | חלקי — `AW-11221673873` |
| CMP / Insytix | זוהה | זוהה בקוד |

ראיה בדוח: `same-origin JS bundle`.

## Audit ציון מוכנות

**נוסחה (אתר שירותים):** בסיס 17 + טלפון 12 + וואטסאפ 12 + אימייל 8 + טופס 18 + עמוד יצירת קשר 15 + CTA 10 + תוויות טופס 8 (מקס. 100). הפחתה על קישורי פנייה שבורים.

### adwrks.co.il — 92/100

| רכיב | נקודות | הערה |
|------|--------|------|
| אימייל | 0/8 | לא זוהה mailto/אימייל בטקסט בדפים שנסרקו |
| אחר | מלא | 2 עמודים: `/`, `/contact-us/` |
| סוג אתר | שירותים | |

**−8 נקודות = אימייל בלבד** (לא הפחתה שיווקית).

### sov-spa.co.il — 100/100

| רכיב | נקודות |
|------|--------|
| כל המשקלים | מלא |
| עמודים | `/`, `/contact/` |
| סוג אתר | **שירותים** (מילות spa/ספא/טיפול + טופס) |

**ביטול סיווג «כללי»:** עודכן `site-kind.ts` למילות מפתח wellness/spa.

**ביטחון ציון:** `scoreConfidence: limited` כשציון 95+ על מעט עמודים — מוצג באזהרה ב-UI.

## תוצאות QA ישיר (read-only)

הרצה: `npx tsx scripts/qa-pr77-scan-direct.mjs`

| אתר | תגים (חלקי+זוהה) | לידים ציון | סוג |
|-----|------------------|------------|-----|
| adwrks.co.il | GA4, Ads, CMP, Insytix | 92 | service |
| sov-spa.co.il | CMP חלקי, Insytix | 100 | service |
| express-hovalot.co.il | CMP חלקי, Insytix | 92 | service |

חנות/נחיתה מוכרים — יש להריץ מול Preview או להוסיף ל-SITES בסקריפט לפי אישור URL.

## בדיקות אוטומטיות

```bash
cd web
npm run typecheck
npx --yes tsx --test src/lib/tracking-tags/detect.test.ts src/lib/lead-readiness/score.test.ts src/lib/tools/catalog.test.ts
```

רגרסיה Wave 2 (דורש שרת מקומי / Preview):

- `node scripts/qa-wave2-fixtures.mjs`
- `node scripts/qa-wave2-real-sites.mjs`
- `qa-pr71` / `qa-wave2-distributed-quota` — לפי מסמכי PR77 קודמים

## Preview

לאחר `git push` — Vercel Preview על branch. **Deployment Protection** עשוי לחסום API ללא bypass — UI נבדק ידנית ב-Preview לאחר התקנת Supabase (לפי בדיקת המשתמש).

## חסמים שנותרו

- צילומי מסך מלאים (desktop + mobile × 5 רוחבים) — לא צורפו ל-repo; מומלץ לצלם מ-Preview לאחר push.
- אימות מלא מול Preview מוגן (API) ללא bypass token.
- אתר חנות/נחיתה «מאושר» — להשלים ב-QA ידני עם URL קבועים.
- תגים שטעונים רק אחרי runtime מלא בדפדפן — יוצגו כלא זוהו / חלקי עם מגבלה מפורשת.

## מה לא שונה (לפי הוראה)

SQL פרודקשן, schema Supabase, מכסות 5/50/100, TTL 60 דקות, בידוד preview/prod, Analytics/Ads, PR #74, merge.

---

**עצירה לפני merge — ממתין לאישור בעל האתר.**