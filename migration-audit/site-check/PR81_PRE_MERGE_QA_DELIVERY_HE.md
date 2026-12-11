# PR #81 — Pre-Merge Final QA

**תאריך:** 11.12.2026  
**PR:** https://github.com/Adwrks365/adwrks/pull/81  
**Baseline:** `6c7c422`

## Node 22 Production Build

- **שיטה:** Node v22.12.0 מ-npx cache (`…\f6c81a5e22bed22a\…\node.exe`), ללא שינוי Node גלובלי (נשאר v26.7.0 ב-PATH הכללי).
- **פקודה:** `node-v22 npm-cli.js run build` אחרי `rm .next` — **PASS**.
- **`package.json` engines:** `>=20.9.0 <26` — Node 22 בתוך טווח; Node 26 מקומי מחוץ לטווח (לא שונה ב-PR).
- **Vercel:** Deployment ל-`6c7c422` — **SUCCESS** (פרויקט `adwrks`). טווח engines תומך ב-22; לוג build ספציפי לגרסת Node ב-Vercel לא נשלף מ-GitHub API — מומלץ לאשר ב-Inspector של deployment.

## HEAD, Checks, Merge

| בדיקה | תוצאה |
|--------|--------|
| HEAD מקומי / remote | `6c7c422` |
| `origin/main` | `86a0aa4` (base PR; עדכני) |
| GitHub Checks | Vercel ×2 + Preview Comments — **PASS** |
| mergeStateStatus | **CLEAN** |
| mergeable | **MERGEABLE** |
| שינויים בלתי צפויים | לא (3 commits SEO + docs בלבד מול base) |

## QA (Node 22 build, `next start` פורט 3478)

- `qa-public-tools-seo-smoke.mjs` — **PASS** (20 URLs + focus=seo + sample)
- `qa-pr81-final-verification.mjs` — **PASS**
- `npm run typecheck` — **PASS**
- `/admin/login/` — 200 (מערכת ניהול לא נפגעה ב-PR)

## Google Ads (טווח PR בלבד)

לא שונו ב-`86a0aa4..6c7c422`:

- `GoogleTags.tsx`, `CookieConsent`, `PrivacyConsent`, `submit-contact-form`, `analytics`

ב-`SiteCheckTool.tsx` ב-PR: הסרת `SiteCheckTitle` client + `heroTitle` מהשרת; **`pushLeadSubmitEvent` נשמר**. כתובת LP `/בדיקת-אתר/` ללא redirect.

## Vercel Preview

- **Ready:** https://adwrks-git-feat-public-tools-seo-aeo-optimization-adwrks.vercel.app  
- **בדיקה אוטומטית:** BLOCKED (SSO 302) — אימות ידני לבעלים אחרי התחברות.

## מסמך SEO 20 עמודים

`PUBLIC_TOOLS_SEO_20_PAGES_FULL_HE.md`

## רשימת אינדוקס (GSC — ידני)

### א. שונו מהותית

- `https://adwrks.co.il/בדיקת-אתר/` (מטא, H1 SSR לקמפיין, routing)
- `https://adwrks.co.il/en/website-check/` (מטא EN)
- `https://adwrks.co.il/כלי-בדיקה/` (ItemList schema)
- עמודי שירות/מאמרים עם קישורי כלים חדשים (SEO, Google Ads, מחירון, hub, מאמרי מהירות/ROI)
- `https://adwrks.co.il/site-check-sample/` — **noindex** (לא לאינדוקס)

### ב. URL Inspection עדיפות גבוהה

1. `/בדיקת-אתר/` (כולל view-source ל-`?focus=seo` — **לא** URL נפרד באינדוקס)
2. `/en/website-check/`
3. `/כלי-בדיקה/`
4. `/site-check-sample/` (אימות הוצאה / noindex)

### ג. אינדוקס מומלץ אחרי פרסום (לא חובה לכל 20)

- `/כלי-בדיקה/`, `/בדיקת-אתר/`, `/en/website-check/`, `/כלי-בדיקה/בדיקת-מהירות-אתר/`, `/כלי-בדיקה/מחשבון-roi/`, `/en/tools/`

### ד. אין לשלוח לאינדוקס

- `/site-check-sample/**`
- `/he/site-check-he/` (404 ציבורי)
- `?focus=seo` כ-URL נפרד
- admin, API, preview

## PR #80 — חפיפה

קבצים עם פוטנציאל קונפליקט במיזוג עתידי (לא במיזוג משולב עכשיו):

- `web/src/generated/routable-path-index.json` (**גבוה** — לרוץ generator אחרי מיזוג #81 ואז #80)
- `web/src/lib/site-check/report.ts`, `types.ts` (PR80 בלבד)
- `web/src/lib/tracking-tags/*` (PR80 בלבד)

PR #81 לא נוגע ב-admin professional audit.

## GO / NO-GO

| | |
|--|--|
| **GO למיזוג** | לאחר אימות Preview ידני (SSO) + אישור בעלים — כל בדיקות CI/QA מקומיות Node 22 עברו. |
| **NO-GO אוטומטי לפרודקשן** | לפי הנחיה — אין merge מצד סוכן. |