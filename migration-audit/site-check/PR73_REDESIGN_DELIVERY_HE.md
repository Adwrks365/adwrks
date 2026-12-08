# PR #73 — Redesign ויזואלי (מרכז כלים + מהירות + ROI)

**ענף:** `feat/phase-b1-public-tools-hub`  
**השראה:** `/בדיקת-אתר/` — hero band, תיבות `site-check-panel`, מקטעי marketing, FAQ, CTA כהה.

## מה שונה

| אזור | שינוי |
|------|--------|
| **מרכז כלים** | Hero עם gradient כמו site-check, trust bullets, קטגוריות עם אייקון + תיאור, כרטיסי כלי עשירים (אייקון SVG, תיאור, 3 bullets, CTA), מקטע «למה להשתמש», CTA תחתון דו-כפתורי |
| **בדיקת מהירות** | Hero + כלי בתוך `site-check-panel`, שלבי «איך זה עובד» בכרטיסים, «מה מקבלים», callout לציון, מגבלות בתיבות, FAQ, CTA |
| **ROI** | אותו מבנה hero/panel, «למי זה מתאים», שלבים, ROI vs ROAS ב-callout, מגבלות, FAQ, CTA |
| **מאמרים / embed** | `embedded` על PageSpeed/ROI מסתיר כותרת כפולה רק בעמודי הכלי — מאמרים ללא שינוי |

## קבצים עיקריים

- `web/src/components/pages/ToolsHubPage.tsx`
- `web/src/components/pages/PageSpeedToolPage.tsx`
- `web/src/components/pages/RoiCalculatorToolPage.tsx`
- `web/src/components/pages/ToolMarketingSections.tsx`
- `web/src/lib/tools/hub-marketing.ts`
- `web/src/app/globals.css` (סגנונות hub + tool pages)

## Screenshots (מקומי)

נתיב: `migration-audit/site-check/pr73-screenshots/` (gitignored)

- `hub-he-desktop.png`, `hub-he-mobile.png`, `hub-en-desktop.png`
- `speed-he-desktop.png`, `speed-he-mobile.png`, `speed-en-desktop.png`
- `roi-he-desktop.png`, `roi-he-mobile.png`

הרצה: `QA_BASE_URL=http://127.0.0.1:PORT node web/scripts/qa-pr73-screenshots.mjs`

## ללא שינוי (אישור)

- **API** — לא נגעו ב-routes `/api/*`
- **Analytics** — לא שינוי ב-Google Tags / אירועים
- **SQL / Supabase / admin** — לא
- **PR #74** — לא
- **Routes** — ללא שינוי נתיבים

## סטטוס

**ממתין לאישור בעלים** לפני merge. אין merge בוצע.