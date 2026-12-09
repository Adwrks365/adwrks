# Wave 1 — הרחבת כלים ציבוריים (4 מחשבונים)

**ענף:** `feat/public-tools-wave1-calculators`  
**Baseline:** `4d85023829775d2212b0fda6f7b6499374d7430a` (main אחרי PR #75)  
**סטטוס:** מוכן לבדיקה — **ללא merge לפרודקשן**

## עמודים חדשים (8 URLs)

| עברית | אנגלית |
|--------|--------|
| `/כלי-בדיקה/מחשבון-עלות-בניית-אתר/` | `/en/tools/website-cost-calculator/` |
| `/כלי-בדיקה/מחשבון-roas/` | `/en/tools/roas-calculator/` |
| `/כלי-בדיקה/מחשבון-עלות-ליד/` | `/en/tools/cpl-calculator/` |
| `/כלי-בדיקה/מחשבון-תקציב-פרסום/` | `/en/tools/advertising-budget-calculator/` |

מרכז הכלים: **7 כרטיסים live** (נראות + מהירות + ROI + 4 חדשים).

## רכיבים שמוחזרו

- `PricingCalculator` — מצב `websiteOnly`, `embedded`, `splitLayout`, בחירה יחידה לחבילות אתר, דגלים ללא מחיר (חנות/שפות וכו').
- `RoiCalculator` / `calculateRoi()` — ללא שינוי לוגיקה (רגרסיה ROI במאמרים).
- `MarketingCalculatorToolPage` — מעטפת שיווקית כמו ROI/PageSpeed (Hero, FAQ, CTA).
- `ToolBreadcrumbs`, `ServiceFaq`, `ToolPageCtaBand`, `PublicToolIcon`, `catalog.ts` / `hub-marketing.ts`.

## נוסחאות

| כלי | נוסחה |
|-----|--------|
| ROAS | `Revenue ÷ Ad Spend` (מכפיל + ×100 לאחוזים) |
| CPL | `Ad Spend ÷ Leads`; CAC ≈ `Spend ÷ (Leads × Close%)` |
| תקציב | לידים: `Leads × CPL`; לקוחות: `Leads = Customers ÷ Close%`, תקציב = `Leads × CPL` |
| עלות אתר | סכום מחירי התחלה מ-`ONETIME_SERVICES` בלבד (לפני מע״מ) |

## בדיקות

```bash
cd web
npx --yes tsx --test src/lib/calculators/ad-metrics.test.ts src/lib/calculators/roi-calculator.test.ts src/lib/tools/catalog.test.ts
npm run typecheck
npm run build
```

QA סטטי (אחרי `npm run start` על פורט מקומי):

```bash
QA_BASE_URL=http://127.0.0.1:3000 node scripts/qa-pr73-public-tools.mjs
```

## צילומי מסך

לאחר פריסת Preview ב-Vercel — לצרף: מרכז כלים (7 כרטיסים), כל מחשבון בדסקטופ ובמובייל.

## חסמים / לא בוצע

- Merge לפרודקשן, שינוי Supabase/SQL, אירועי GA4 חדשים, DataForSEO/OpenAI בתשלום, שינוי מחירון.
- `qa:preview-visibility-budget` — עדיין תלוי Supabase CLI מקומי (לא קשור ל-Wave 1).

## PR / Preview

- **PR:** [#76](https://github.com/Adwrks365/adwrks/pull/76)
- **Commit SHA (redesign):** `a390bec` — [PR #76](https://github.com/Adwrks365/adwrks/pull/76)
- **Preview:** https://adwrks-git-feat-public-tools-wave1-calculators-adwrks.vercel.app

## Redesign מקצועי (PR feedback)

- מעטפת **`pro-calc`** מבודדת תחת `.tool-page--pro-calculator` בלבד — **לא** נוגעת ב-`PricingCalculator` / `RoiCalculator` במאמרים.
- `WebsiteCostProCalculator` — כרטיסי סוג אתר ברוחב מלא (3 בשורה בדסקטופ), פאנל תוצאות כהה, KPI ₪3,000.
- ROAS / CPL / תקציב — טופס בהיר, תוצאות כחול-כהה, KPI מרכזי, כרטיסי משנה, מצב ריק ברור.
- עברית: טופס מימין, תוצאות משמאל (LTR הפוך באנגלית).
- CTA סגירה בסגנון PR #75 + `tools-wave1-before-footer`.
- תיקון ניגודיות: טקסט `#0f172a` על לבן, תוצאות `#fff` על `#0f2744`, קלטים עם מסגרת `#cbd5e1`.

### לפני / אחרי (שורש הבעיה)

| לפני | אחרי |
|------|------|
| שימוש חוזר ב-`pcalc-*` / `rcalc-*` (עיצוב לרקע כהה) בתוך פאנל לבן | רכיבי `pro-calc-*` ייעודיים לעמודי כלים |
| כרטיסי אתר צרים בחצי פאנל | שורת כרטיסים מלאה + סיכום נפרד |
| טקסט בהיר/לבן על רקע לבן | WCAG AA על כל שכבות הממשק |

### QA מקומי (build מ-PR)

| בדיקה | תוצאה |
|--------|--------|
| Unit (ad-metrics, roi, catalog) | 12/12 pass |
| typecheck | pass |
| production build | pass |
| qa-pr73-public-tools (16 URLs) | PR73_TOOLS_SEO_OK |

### צילומים

- מרכז כלים: `wave1-hub-desktop.png` (מקומי) — תג «7 כלים פעילים»; גריד עם 7 כרטיסים בגלילה.
- מחשבון ROAS: דו-עמודתי בדסקטופ (1000/4000 → 4× / 400%).