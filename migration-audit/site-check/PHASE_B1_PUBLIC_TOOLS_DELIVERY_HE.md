# Phase B1 — PR כלים ציבוריים (מסירה)

**PR:** https://github.com/Adwrks365/adwrks/pull/73  
**ענף:** `feat/phase-b1-public-tools-hub`  
**Commit:** `a871647`  
**Baseline:** `ca857fb` (main / PR #71)  
**Preview:** https://adwrks-git-feat-phase-b1-public-tools-hub-adwrks.vercel.app/ _(Vercel — Deployment Protection פעיל)_  
**מקור:** פיצול מ-PR #72 (`feat/phase-b1-tools-admin-hub` @ `44deb6a`) — ללא admin / Supabase / contact.

## שינויים

- מרכז `/כלי-בדיקה/`, `/en/tools/`
- עמודים עצמאיים: מהירות + ROI (HE/EN)
- Mega menu + מובייל — 3 כלים פעילים בלבד
- SEO: alternates, sitemap, breadcrumbs, JSON-LD
- `global-error.tsx` + `engines.node` (>=20 <26) — תיקון build כש-`NODE_ENV=development` בסביבה
- מיפוי `PricingCalculator` במסמכי תכנון — **לא** נוסף למרכז

## עצמאות

- אין `/admin`, אין `@supabase/*`, אין שינוי `POST /api/contact/`, אין SQL.

## QA מקומי

| בדיקה | הערה |
|--------|------|
| `npm run typecheck` | להריץ עם `NODE_ENV` לא מוגדר כ-development |
| `npm run build` | עבר מקומית לאחר הסרת `NODE_ENV=development` |
| Vercel | SUCCESS (PR #73) |
| `npm run audit:visibility-sql` | ok |
| Unit (`node --test` *.test.ts) | דורש TS loader כמו ב-CI |
| Visibility Budget / Tags / PR68 | על Preview Vercel |

## Build — שורש הכשל המקורי

`/_global-error` + `useContext` null נגרם כמעט תמיד מ-**`NODE_ENV=development`** בזמן `next build` (לא משינוי B1). Next בונה production עם `NODE_ENV=production` — אין להגדיר development ב-shell/CI לפני build.

## צילומי מסך

לבצע על Preview: מרכז, mega menu, מובייל, מהירות/ROI HE+EN, מאמרי embed.

## מיזוג

עדיפות ראשונה לאישור בעלים — **ללא** merge עד אישור מפורש.