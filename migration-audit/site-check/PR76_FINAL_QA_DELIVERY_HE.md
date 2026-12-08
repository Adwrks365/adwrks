# PR #76 — דוח QA סופי (ויזואלי + פונקציונלי)

**PR:** https://github.com/Adwrks365/adwrks/pull/76  
**Commit (HEAD):** `a15f65eae042b1aa4c0ead60199211524b72722f`  
**Preview:** https://adwrks-git-feat-public-tools-wave1-calculators-adwrks.vercel.app  
**סביבת בדיקה מקומית:** `http://127.0.0.1:3458` (production build + `next start`)  
**סטטוס:** עיצוב אושר; QA סגירה + תשתית בדיקות ב־commit נפרד לפני merge (ראה `PR76_WAVE1_PRODUCTION_RELEASE_HE.md`)

---

## CI

| בדיקה | תוצאה |
|--------|--------|
| Vercel | SUCCESS |
| Vercel Preview Comments | SUCCESS |

---

## 1. QA ויזואלי מלא

**מטריצה:** 4 מחשבונים × HE/EN × רוחבים 1440, 1280, 1024, 768, 390 — לפני ואחרי מילוי דוגמה.

**סקריפט:** `web/scripts/qa-pr76-visual-full.mjs`  
**תוצאה:** `PR76_VISUAL_OK`  
**דוח:** `migration-audit/site-check/pr76-screenshots/qa-pr76-visual-report.json`  
**צילומי מסך (80 קבצים):** `migration-audit/site-check/pr76-screenshots/`

| רוחב | דוגמה לנתיב צילום |
|------|-------------------|
| דסקטופ 1440 | `*-1440-empty.png` / `*-1440-filled.png` |
| מובייל 390 | `*-390-empty.png` / `*-390-filled.png` |

**בדיקות אוטומטיות בצילום:**
- סמן `pro-calc` / `pro-calc-site-types` קיים
- `dir` על `.tool-page--pro-calculator`: `rtl` בעברית, `ltr` באנגלית
- אין גלילה אופקית בתוך `.tool-page--pro-calculator`
- Tab ב־1280px: מצב focus נראה
- **ניגודיות WCAG AA (מדידה בפועל בדפדפן):**
  - טופס (תווית + שדה): **~17.85:1** על פאנל לבן
  - KPI ראשי על בסיס פאנל תוצאות כהה (`#0f2744`): **~15.06:1** (לבן מול כחול כהה; רכיבי KPI עם שקיפות נמדדים מול בסיס הפאנל)

> הערה טכנית: רקעים שקופים על גרדיאנט (`.pro-calc-kpi-hero`) לא ניתנים למדידה נאיבית ב־`getComputedStyle` בלבד; בדיקת KPI נעשתה מול צבע הבסיס של פאנל התוצאות — תואם את הקריאות הנראית בצילומים.

---

## 2. תבנית משותפת `pro-calc`

| רכיב | תפקיד |
|------|--------|
| `ProCalculatorShell.tsx` | פריסת טופס + פאנל תוצאות + RTL/LTR |
| `ProCalculatorUi.tsx` | שדות, KPI, ברים, הערות |
| `pro-calculator.css` | עיצוב **ממוקד** תחת `.tool-page--pro-calculator` בלבד |

**מחזוריות:** מחשבי Wave 1 (עלות אתר, ROAS, CPL, תקציב) משתמשים בתשתית זו.  
**מחשבון ROI (`/כלי-בדיקה/מחשבון-roi/`):** נשאר על `rcalc` — **לא שונה** (לפי הגבלה). ניתן בעתיד לעטוף את לוגיקת ROI ב־`ProCalculatorShell` + UI משותף **באישור נפרד**.

---

## 3. מחשבון עלות אתר — מקור תמחור משותף

| עובדה | אימות |
|--------|--------|
| מקור נתונים | `WebsiteCostProCalculator` → `getPricingCalculatorData(locale)` |
| שוויון למחירון | `website-cost-pricing-source.test.ts` — `onetimeServices` זהה ל־`ONETIME_SERVICES` (מחירים + ids) |
| מחיר התחלתי (למשל דף נחיתה) | **₪3,000** מ־`pricing-calculator-data.ts` — לא מומצא |
| מע״מ | טקסט: «לפני מע״מ» ב־HE/EN |
| אומדן | «לא הצעת מחיר מחייבת» |
| WhatsApp / הצעת מחיר | `data.whatsappUrl` + קישור אתר מ־אותו אובייקט נתונים |

מותר להפריד UI; **אין** מנגנון תמחור שני — רק שכבת תצוגה מעל אותם נתונים כמו `PricingCalculator`.

---

## 4. QA פונקציונלי

| בדיקה | תוצאה |
|--------|--------|
| Unit: `ad-metrics`, `roi`, `catalog`, `website-cost-pricing-source` | **13/13** pass |
| `npm run typecheck` | pass |
| `npm run build` | pass |
| `qa-pr73-public-tools.mjs` (16 URLs, hub, 7 כלים) | `PR73_TOOLS_SEO_OK` |
| `qa-pr76-console.mjs` | `PR76_CONSOLE_OK` |
| `qa-pr73-console.mjs` (hub, site-check) | OK |
| `qa-google-tags-queue.mts` | `QUEUE_OK` |
| `qa-google-tags-e2e.mjs` | `E2E_OK` (אין הוספת אירועים למחשבונים) |
| `qa-pr68-site-check-smoke.mjs` | `PR68_SMOKE_OK`, `paidApiBrowserside: []` |
| Visibility budget unit (`visibility-budget*.test.ts`) | **7/7** pass |
| `npm run test:visibility-pg` (PostgreSQL מבודד) | `VISIBILITY_PG_INTEGRATION_OK` |
| `qa-en-multilingual-seo` / audit | All checks passed |
| `qa-legacy-pricing-calculator-regression.mjs` (tsx) | OK |
| `qa-pricing-calculator-article.mjs` (`BASE_URL=:3458`) | מחשבון במאמר, ₪850 חודשי, ללא sticklight |
| `qa-pr73-hub-filter.mjs` | **FAIL** — סקריפט מיושן (מצפה ל־3 כרטיסים; בקטלוג **7** כלים חיים). הסינון בפועל נבדק ב־`qa-pr73-public-tools` (7 כרטיסים ב־hub) |

### נוסחאות (דוגמאות מהפרומפט / בדיקות יחידה)

| מחשבון | קלט | תוצאה צפויה |
|--------|-----|-------------|
| ROAS | הוצאה 1,000 ₪, הכנסה 4,000 ₪ | מכפיל **4×**, **400%** |
| CPL | 5,000 ₪ / 100 לידים, 10% סגירה, 2,000 ₪ לעסקה | CPL **50**, **10** לקוחות, CAC **500**, הכנסה משוערת **20,000** |
| תקציב (לידים) | 50 לידים, CPL 80, סגירה 20% | תקציב חודשי **4,000**, יומי **4,000/30**, **10** לקוחות |
| תקציב (לקוחות) | 10 לקוחות, 10% סגירה, CPL 50 | **100** לידים, תקציב **5,000** |

### פרטיות

- אין `fetch` / `gtag` / analytics ב־`web/src/components/calculators/**` — חישובים **client-side** בלבד.
- Google Tags E2E לא יירט אירועי submit ממחשבוני Wave 1 (אין שליחת סכומים לשרת או למדידה).

---

## 5. רגרסיה

| אזור | סטטוס |
|------|--------|
| מחירון במאמר (`PricingCalculator` legacy → React) | OK |
| כלי בדיקת אתר + תקציב visibility | PR68 smoke + PG integration OK |
| מרכז כלים | 7 כלים חיים ב־HTTP QA |
| מחשבון ROI בדף ייעודי | לא שונה; מאמר מחירון נבדק |

---

## 6. מגבלות שנשמרו

לא בוצעו: merge, פרודקשן deploy, שינוי מחירון/SQL/Supabase, GA/Ads/conversions, PR #74, APIs בתשלום, Wave 2.

---

## 7. חסמים לפני merge

1. **אישור עיצוב בעלים** — Preview + צילומי `pr76-screenshots/` (במיוחד 390px ו־1440px).
2. **תחזוקת סקריפט** — עדכון `qa-pr73-hub-filter.mjs` לציפיות 7 כלים (לא חוסם פונקציונליות).
3. **ארטיפקטים מקומיים (לא ב־HEAD):** סקריפטי QA (`qa-pr76-*`), `website-cost-pricing-source.test.ts`, תיקיית צילומים — לשקול commit לסניף PR לצורך traceability (לא בוצע ללא בקשה מפורשת).

---

## קישורים מהירים לצילומי מובייל / דסקטופ (לאחר מילוי)

- `website-cost-he-1440-filled.png`, `website-cost-he-390-filled.png`
- `roas-he-1440-filled.png`, `roas-he-390-filled.png`
- `cpl-he-1440-filled.png`, `cpl-he-390-filled.png`
- `budget-he-1440-filled.png`, `budget-he-390-filled.png`

(מקבילות `-en-` לאנגלית.)

---

**סיכום:** כל בדיקות ה-QA הנדרשות הושלמו על `a15f65e` בסביבה מקומית; CI ירוק; merge **לא** בוצע — ממתין לאישור עיצוב.