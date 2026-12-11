# Phase B2.1 — Professional Audit Live Free Modules & Budget Foundation

**Branch:** `feat/phase-b2-professional-audit-foundation`  
**PR:** https://github.com/Adwrks365/adwrks/pull/80  
**Baseline:** `ff3d662`  
**Production:** לא פורסם · **לא merge** · Preview בלבד

---

## 1. סטטוס Phase B2

| רכיב | מצב |
|------|-----|
| תשתית registry + admin UI | ✅ |
| מודולים חינמיים **Live** (מנועי ספרייה) | ✅ ב-Preview |
| מודולים בתשלום (DFS / OpenAI) | **חסום** — ללא mock בתוך ריצה live |
| תקציט מקצועי | **Mock ledger** ($5/$50/$0.50 — לא מאושר לפרוד) |
| Jobs ארוכים | **Stepped** `POST …/advance` (מודול לבקשה) |
| SQL חדש | **לא נדרש** — `result_json` schema `b2.1` |

**Phase B2 אינו סגור לפרוד** — עדיין אין תקציב live / ספקים בתשלום.

---

## 2. `data_lane` מול `lane` (professional)

| ממד | ערך | משמעות |
|-----|-----|--------|
| `data_lane` | `preview` / `prod` | בידוד נתונים לפי סביבת פריסה (`AGENCY_DATA_LANE`) |
| `lane` על הרשומה | `professional` | סיווג שימוש / תקציב (לא מחליף `data_lane`) |
| `result_json.budgetLane` | `professional` | מטא-דאטה בתוך הדוח |

בדיקה מקצועית ב-Preview נשמרת ב-`data_lane=preview`. RLS + שאילתות API מסננות לפי `getAgencyDataLane()` — אין חשיפה cross-env.

---

## 3. ארכיטקטורת הרצה

```
POST /api/admin/professional-audit/runs/        → יוצר checkId, status=pending, reserve mock budget
POST …/runs/[checkId]/advance/                  → מודול אחד (maxDuration 60s), עדכון progress
GET  …/runs/[checkId]/                         → קריאה בלבד (ללא חיוב חוזר)
```

מפתחים: `web/src/lib/professional-audit/run-state.ts`, `run-module.ts`, `live-runners.ts`, `professional-budget-mock.ts`.

---

## 4. מודולים

| מודול | מקור | Live | הערות |
|--------|------|------|--------|
| technical_seo | `runSiteCheck` | ✅ | עומק כמו כלי ציבורי; 429 לא כשבור |
| pagespeed | `runPageSpeedInsights` + מכסת PSI | ✅ אם מפתח + מכסה | mobile/desktop ב-advance body |
| tracking_tags | `runTrackingTagsScan` | ✅ | ללא הפעלת אירועים |
| lead_readiness | `runLeadReadinessScan` | ✅ | ללא שליחת טפסים |
| google_visibility | — | **unavailable** | `blocked_provider` |
| ai_visibility | — | **unavailable** | `blocked_provider` |

**Mock מלא:** `PROFESSIONAL_AUDIT_MOCK=1`  
**Live חינמי (ברירת מחדל):** אלא אם `PROFESSIONAL_AUDIT_LIVE_FREE_MODULES=0`

---

## 5. תקציט (mock)

- קובץ: `professional-budget-mock.ts` — reserve / settle / snapshot  
- **לא** נוגע ב-visibility $1/יום או מכסות 5/50/100 ציבוריות  
- אומדן: `cost-estimate.ts` + snapshot יומי/חודשי mock  

---

## 6. היסטוריה

- `agency_check_runs` + `tool_id=professional_audit`  
- `/admin/history/` — עמודת `data_lane`, קישור **תוצאות** ל-`professional_audit`  
- `/admin/professional-audit/[checkId]/` — ללא הרצה חוזרת  

קיצור מליד: `/admin/professional-audit/?leadId=…&websiteUrl=…` (Admin בלבד, ללא הרצה אוטומטית).

---

## 7. בדיקות מקומיות

| בדיקה | תוצאה |
|--------|--------|
| `npm run typecheck` | PASS |
| `npx tsx --test src/lib/professional-audit/professional-audit.test.ts` | 7 PASS |
| `npm run build` | ראה CI / הרצה מקומית |

UAT ב-Preview: הרצת 4 מודולים חינמיים על `https://adwrks.co.il` — צילומי מסך על ידי בעלים לאחר Preview Ready.

---

## 8. SQL / Verify / Rollback

- **אין migration חדש** ב-B2.1  
- TRUNCATE / GRANT נפרדים מ-Phase B1 — **לא הוחלו** ב-QA  

---

## 9. חסמים שנותרו

- תקציב מקצועי **live** (Supabase visibility ledger)  
- DFS / OpenAI  
- עומק סריקה SEO pro מורחב (הצעה לעתיד בלבד)  
- PDF / Wave 3 / B3–B5  

---

## 10. מסך Preview

לאחר push: Vercel Preview על PR #80 → `/admin/professional-audit/` (דורש Admin).

**Commit SHA:** יתעדכן לאחר push סופי של B2.1.