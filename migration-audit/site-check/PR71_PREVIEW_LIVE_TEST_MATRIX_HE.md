# PR #71 — מטריצת בדיקות חיות (ממתין לאישור תקציב)

**לא לבצע קריאות בתשלום לפני אישור נפרד.** תקציב QA מוצע: **עד $1/יום כולל** DataForSEO + OpenAI (`VISIBILITY_TOOL_DAILY_BUDGET_USD`).

## רזרבה לפני בדיקה (קוד HEAD)

| | USD |
|---|---|
| DFS מקס (poisoned + async + depth) | ~**0.0305** |
| OpenAI מקס (4× token ceiling + web) | ~**0.0470** |
| **רזרבה מלאה** | ~**0.0775** |
| טיפוסי (מסמכים) | ~**0.0445** |

Settlement מחזיר עודף; קריאות נוספות נחסמות אם חורגות מהרזרבה (`fullCheckCanAffordAdditionalMicros`).

## אתרים מוצעים

| אתר | מטרה |
|---|---|
| express-hovalot.co.il | עסק שירותים, תחרות מקומית |
| adwrks.co.il | מותג, אזכור מותג/AI |
| sov-spa.co.il | תרחיש spa / מקומי |

## מטריצה (לאחר אישור)

| # | אתר | בדיקה | צפוי | עלות משוערת |
|---|-----|--------|------|-------------|
| 1 | כל אתר | בדיקה מלאה ראשונה (live) | organic, מתחרים, profiles, AIO | עד רזרבה ~$0.078 |
| 2 | אותו אתר | חוזרת תוך 6h | cache, ללא חיוב DFS חוזר | ~OpenAI בלבד אם AI live |
| 3 | — | מכסת מבקר (2/יום) | 429 ידידותי | $0 |
| 4 | — | תקרה יומית $1 | חסימה לפני API | $0 |
| 5 | — | Kill switch | הודעה, סריקה ראשונה נשמרת | $0 |

## אימות לאחר כל ריצה

- Ledger: `visibility_daily_ledger`, `visibility_tool_daily`, `visibility_provider_daily`
- התאמה ל-`user_data` / חשבוניות DataForSEO (ידני)
- OpenAI usage מול `visibility_provider_daily` (openai)
- UI: מובייל + דסקטופ, HE + EN, ללא backlinks בחינם