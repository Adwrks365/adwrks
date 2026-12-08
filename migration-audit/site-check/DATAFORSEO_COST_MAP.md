# מיפוי עלויות DataForSEO — כלי בדיקת נראות (חינמי)

מקורות רשמיים (נבדק 08/12/2026):

- [תמחור Organic SERP](https://dataforseo.com/pricing/google-serp/google-organic-serp-api)
- [Live Advanced endpoint](https://docs.dataforseo.com/v3/serp/google/organic/live/advanced/)
- [עדכון תמחור depth Sep 2025](https://dataforseo.com/update/important-serp-api-remains-fully-operational-pricing-update)
- [פרמטרים בתוספת תשלום](https://dataforseo.com/help-center/serp-api-cost-explained)

**Live base:** $0.002 לעמוד SERP ראשון (עד 10 תוצאות).  
**עמודים נוספים (depth):** $0.0015 לעמוד (Live, הנחת 25%).  
**תוספות (כל אחת +$0.002 Live base):** `load_async_ai_overview`, `resolve_poisoned_results`, `calculate_rectangles`.

## קריאות בקוד (פרודקשן — בדיקה חינמית)

| # | קובץ | Endpoint | סוג | Live | מטרה | depth | קריאות/בדיקה | async AI | poisoned | goto |
|---|------|----------|-----|------|------|-------|--------------|----------|----------|------|
| 1 | `dataforseo-live-task.ts` | `POST /v3/serp/google/organic/live/advanced` | Live Advanced | כן | 3 ביטויי גוגל לנראות | 20 | 3 | כן (ברירת מחדל בבקשה) | לפי env | כן (תמיד) |
| 2 | `search-public-profiles.ts` | אותו endpoint | Live Advanced | כן | חיפוש פרופילים ציבוריים | 10 | 2 | לא | לפי env | כן |
| 3 | `provider-preflight.ts` | `GET /v3/appendix/user_data` | Appendix | — | יתרה לפני בדיקה | — | 0* | — | — | — |
| 4 | `domain-authority.ts` | `POST /v3/backlinks/summary/live` | Backlinks | כן | **כבוי** בחינם (`BUSINESS_VISIBILITY_BACKLINKS=off`) | — | 0 | — | — | — |
| 5 | `domain-authority-backlinks-sample.ts` | `POST /v3/backlinks/backlinks/live` | Backlinks | כן | דגימות — כבוי בחינם | — | 0 | — | — | — |
| 6 | `dataforseo-audit-run.ts` | locations + SERP | פנימי | — | לא בנתיב משתמש | — | 0 | — | — | — |

\* preflight — ללא חיוב SERP; אין קריאת SERP לפני אישור.

### AI (לא DataForSEO)

| מקור | API | מטרה | בדיקה חינמית |
|------|-----|------|----------------|
| `run-model-answer.ts` | OpenAI Responses | שאלות AI / SOV | live עם מפתח |

### PageSpeed

| מקור | API | מטרה |
|------|-----|------|
| `api/pagespeed` | Google PageSpeed Insights | מהירות (נפרד מ-DFS) |

## אומדן עלות לבקשת Live Organic (נוסחה)

עמודים = `ceil(depth / 10)` (מינימום 1).

```
עלות ≈ 0.002 + max(0, עמודים-1)×0.0015
      + (async_ai ? 0.002 : 0)
      + (poisoned ? 0.002 : 0)
```

**ביטוי נראות (depth 20, async on, poisoned off):** $0.002 + $0.0015 + $0.002 ≈ **$0.0055**  
**ביטוי נראות (poisoned on):** +$0.002 → **~$0.0075**  
**פרופיל ציבורי (depth 10, ללא async):** **~$0.002** (+ poisoned אם פעיל)

## עלות לבדיקה חינמית מלאה (אומדן)

| תרחיש | חישוב | USD |
|--------|--------|-----|
| מינימלי | 3×$0.0035 (ללא async/poisoned) + 2×$0.002 | **~$0.0145** |
| טיפוסי | 3×$0.0055 + 2×$0.002 | **~$0.0205** |
| מקסימלי (poisoned) | 3×$0.0075 + 2×$0.004 | **~$0.0305** |

## נפחים

| בדיקות | טיפוסי (~$0.021) | מקס (~$0.031) |
|--------|------------------|---------------|
| 100 | ~$2.1 | ~$3.1 |
| 500 | ~$10.5 | ~$15.5 |
| 1,000 | ~$21 | ~$31 |
| 5,000 | ~$105 | ~$155 |

**תקציב יומי מוצע $1** ≈ **~48 בדיקות טיפוסיות** — לא תואם 20 בדיקות + מרווח בלי cache; יש לאמת לפני `VISIBILITY_BUDGET_ENFORCE=on`.

## בדיקה מקצועית (+ Backlinks)

| רכיב | עלות משוערת |
|--------|-------------|
| בדיקה חינמית מלאה | ~$0.02–0.03 |
| Backlinks summary (`domain-authority.ts` אומדן $0.02002) | +~$0.02 לדומיין |
| דגימות backlinks (אופציונלי) | תוספת |

**סה״כ מקצועי משוער:** **~$0.04–0.08** לליד (ללא הרחבות מילות מפתח / מתחרים).

## שדות `cost` ב-API

`dataforseo-live-task.ts` קורא `json.cost` ו-`task.cost` (USD float). מומלץ להמיר ל-**micros** (`round(usd * 1e6)`) ל-ledger. אין להסיק מחיוב מיתרה כוללת בזמן בקשות מקבילות — להעדיף `task.id` + `cost` בתגובה.

## Cache קיים

אין cache SERP משותף בין instances היום. תשתית PR #69 / ענף חדש: `visibility_result_cache` 6 שעות.