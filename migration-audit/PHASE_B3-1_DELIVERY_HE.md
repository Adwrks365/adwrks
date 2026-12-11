# Phase B3-1 — מסירת Google Visibility למערכת הבדיקות המקצועית

**תאריך:** 11.12.2026  
**Baseline:** `d280347` + ענף פיתוח B3-1 (לא ממוזג לפרודקשן בתשלום)  
**סטטוס:** מוכן להפעלה מבוקרת — **GO: מותנה** (ראו סוף המסמך)

---

## 1. מה מוחזר מהמנוע הקיים

ממוחזר **`fetchDataForSeoOrganicLiveTask`** / `fetchDataForSeoOrganicLiveTaskUnchecked`:

- Endpoint: `POST /v3/serp/google/organic/live/advanced`
- מיקום (`location_code`), שפה, מכשיר, `depth`, `load_async_ai_overview`, `resolve_poisoned_results` (לפי env)
- פענוח מיקום אורגני, AI Overview sampling, עלות `cost` בתגובה
- **לא** מופעל: `visibility-full-check`, פרופילים ציבוריים, OpenAI, Backlinks

---

## 2. מה נפתח ב-B3-1

| רכיב | נתיב |
|------|------|
| הגדרות מודול | `google-visibility-config.ts` |
| אומדן עלות | `google-visibility-estimate.ts` |
| הצעת ביטויים מקומית | `suggest-google-keywords.ts` |
| הרצת מודול + fixture | `professional-google-visibility-run.ts`, `google-visibility-fixtures.ts` |
| KPI / טבלה / סיכום | `module-presenters.ts`, `executive-summary.ts`, `ProfessionalAuditResultPanels.tsx` |
| Admin — ביטויים מאושרים | `AdminProfessionalAudit.tsx` |
| חיווט ריצה | `run-module.ts` |
| ולידציה | `orchestrator.ts` |
| עומק SERP מותאם | `dataforseo-live-task.ts`, `parse-serp-items.ts` (פרמטר `maxOrganicDepth`) |
| בדיקות | `google-visibility.test.ts` |

---

## 3. הגדרות המודול (ברירת מחדל)

| שדה | ברירת מחדל |
|-----|------------|
| מדינה | IL |
| שפת חיפוש | he (או en לפי שפת דוח) |
| ביטויים מאושרים | עד **5** מומלץ, מקס **10** |
| עומק | **100** תוצאות אורגניות (10 עמודי SERP) |
| מכשיר | mobile (אחד; ניתן desktop) |
| AI Overview | async מופעל (ניתן לכבות בהגדרות אובייקט) |

אין הרצה על ביטויים שלא ב-`approvedKeywords`.

---

## 4. דוגמת תוצאות (fixture)

הפעלה מקומית: `PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIXTURE=1` או `PROFESSIONAL_AUDIT_MOCK=1`.

תרחיש `top10`: מיקום 4, URL שירות, KPI ‎4/1/1/0, טבלה באקורדיון, סיכום מנהלים דטרמיניסטי.

---

## 5. אומדן עלות — 5 ו-10 ביטויים (mobile, depth 100, async AI on, poisoned off)

נוסחה לקריאה: `0.002 + (⌈depth/10⌉-1)×0.0015 + (async ? 0.002 : 0)` לכל ביטוי×מכשיר.

| עומק | לעמוד SERP | לביטוי אחד (typical) |
|------|------------|----------------------|
| 20 | 2 | ~$0.0055 |
| 50 | 5 | ~$0.011 |
| **100** | **10** | **~$0.0175** |

**טבלה מלאה (typical / max poisoned-off|on), mobile, async AI, מכשיר אחד:**

| עומק | 1 ביטוי typical | 1 ביטוי max* | 5 typical | 5 max* | 10 typical | 10 max* |
|------|-----------------|--------------|-----------|--------|------------|---------|
| 10 | $0.004 | $0.006 | $0.020 | $0.030 | $0.040 | $0.060 |
| 20 | $0.0055 | $0.0075 | $0.0275 | $0.0375 | $0.055 | $0.075 |
| 50 | $0.011 | $0.013 | $0.055 | $0.065 | $0.110 | $0.130 |
| 100 | $0.0175 | $0.0195 | $0.0875 | $0.0975 | $0.175 | $0.195 |

\* max כאשר `DATAFORSEO_RESOLVE_POISONED_RESULTS=1` (+$0.002 למשימה). בלי poisoned: typical = max.

| ביטויים | מכשירים | אומדן typical |
|---------|---------|----------------|
| **5** | 1 | **~$0.0875** |
| **10** | 1 | **~$0.175** |

אם `DATAFORSEO_RESOLVE_POISONED_RESULTS=1`: +$0.002 לביטוי → 5 ביטויים ≈ **$0.0975**, 10 ≈ **$0.195**.

שני מכשירים — כפל ממשי של מספר המשימות.

---

## 6. בקרת תקציב

- **Reserve בריצה:** `professionalAuditReserveUsd` → `totalUsdMax` ב-`runs/route.ts` (לא typical).
- **שער מודול:** `run-module` משתמש ב-`cost.totalUsdMax` לפני קריאה חיה.
- **Settlement** דרך `settleProfessionalBudget` ב-advance (קיים).
- **פרודקשן:** `PROFESSIONAL_AUDIT_ALLOW_PAID` **לא מופעל** — שער `paid-provider-guard` חוסם קריאות חיות.
- תקציב ציבורי **$1/יום** — ללא שינוי.
- Cache מקצועי מלא — לא הושלם ב-B3-1 (מנוע משתמש ב-`unchecked` ללא `visibility-full-check`).

---

## 7. QA

| בדיקה | תוצאה |
|--------|--------|
| `npm run typecheck` | להריץ לפני מיזוג |
| `npx tsx --test src/lib/professional-audit/google-visibility.test.ts` | יחידה B3-1 |
| `npm run test:professional-audit-unit` | רגרסיה מקצועית |
| `npm run build:docker` | Node 22 |
| קריאות DataForSEO בתשלום | **לא בוצעו** |

תרחישי fixture מכסים: מקום 1, עשירייה, מחוץ לעשירייה, לא נמצא, AI Overview, partial, שגיאת API (במבחנים).

---

## 8. משתני env (הפעלה עתידית)

| משתנה | תפקיד |
|--------|--------|
| `PROFESSIONAL_AUDIT_ALLOW_PAID=1` | לאפשר קריאות חיות |
| `PROFESSIONAL_AUDIT_BUDGET_STORE=supabase` | תקציב מקצועי |
| `PROFESSIONAL_AUDIT_BUDGET_ENFORCE=1` | אכיפה |
| `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` | ספק |
| `PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIXTURE=1` | fixture מקומי בלבד |
| `PROFESSIONAL_AUDIT_MOCK=1` | mock כללי |

**לא לשנות** בפרודקשן עד אישור בעלים.

---

## 9. SQL נוסף

**לא נדרש** ל-B3-1 (שימוש ב-ledger ו-`agency_check_runs` הקיימים).

---

## 10. הוראות הפעלה עתידיות

1. אישור בעלים + טעינת DataForSEO ($50 מינימום טעינה, לא מנוי).
2. Preview: `PROFESSIONAL_AUDIT_ALLOW_PAID=1`, תקציב Supabase, בדיקה אחת עם 1–2 ביטויים ועומק 20.
3. אימות settlement מול `cost` ב-API.
4. פרודקשן רק לאחר UAT.

---

## 11. חסמים שנותרו

- ביטול קישור / PDF ציבורי / WhatsApp — **לא אומתו ידנית** (ניתן fixture QA).
- Cache מקצועי DataForSEO (מפתחות נפרדים מציבורי).
- Preflight יתרה לפני ריצת מודול (מומלץ B3-1.1).
- מודול **ai_visibility** — עדיין B3-2.

---

## 12. GO / NO-GO לבדיקת ספק ראשונה בתשלום

| | |
|--|--|
| **GO (מותנה)** | לאחר מיזוג קוד זה לפרודקשן **עם** `ALLOW_PAID` כבוי — אין סיכון חיוב. להפעלה בתשלום: אישור בעלים + Preview + בדיקה ידנית אחת. |
| **NO-GO** | עד סיום typecheck/build/unit ב-CI ואישור מפורש להפעיל `PROFESSIONAL_AUDIT_ALLOW_PAID`. |

---

## סיום Phase B2 (תיעוד)

- מייל ודוח ציבורי — **אומתו** על ידי בעל האתר.
- ביטול קישור, PDF ציבורי, WhatsApp — **טרם אומתו** (מימוש קיים).

---