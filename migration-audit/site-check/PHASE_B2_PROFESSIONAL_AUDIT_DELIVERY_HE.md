# Phase B2 — Professional Audit Foundation (מסירה ראשונה)

**Branch:** `feat/phase-b2-professional-audit-foundation`  
**Production:** לא פורסם (Preview בלבד)  
**מגבלה:** אין קריאות API בתשלום · DataForSEO לא נטען · mock ברירת מחדל

---

## 1. ארכיטקטורה (סיכום)

```
Admin UI (/admin/professional-audit/)
    → GET /api/admin/professional-audit/modules/
    → POST /api/admin/professional-audit/estimate/
    → POST /api/admin/professional-audit/runs/ (Admin + CSRF + approved)
        → validateProfessionalAuditInput (URL + SSRF)
        → buildProfessionalAuditEstimate
        → agency_check_runs insert (lane=professional, tool_id=professional_audit)
        → runProfessionalAudit (mock runners ב-Phase B2)
        → result_json + history
```

**Orchestration מלא (jobs ארוכים):** לא מומש ב-B2 — מוצע ב-H: `after()` / רשימת מודולים סדרתית / או worker עתידי באישור. אין ספק תורים חדש.

---

## 2. טבלת יכולות

| Module | Existing engine | Reuse B2 | Missing | Provider | Cost | Phase |
|--------|-----------------|----------|---------|----------|------|-------|
| SEO טכני | `site-check/run-scan` | mock / LIVE_FREE flag | עומק מלא pro | ADWRKS | $0 | B2 |
| PageSpeed | `api/pagespeed` | mock / PSI key | field vs lab UI | Google PSI | $0* | B2 |
| נראות גוגל | `run-visibility-check` + DFS | **blocked** | טעינת חשבון | DataForSEO | ~$ | B2 mock |
| נראות AI | `run-model-answer` | **blocked** | תקציב pro | OpenAI | ~$ | B2 mock |
| תגי מדידה | `tracking-tags/detect` + public-scan | mock / adapter | המרות לא מאומתות | ADWRKS | $0 | B2 |
| מוכנות לידים | site-check + wave2 | mock | — | ADWRKS | $0 | B2 |
| Backlinks עומק | `domain-authority.ts` | — | UI pro | DFS | ~$ | B3 |
| מילות מפתח / מפות | — | — | APIs | DFS | ~$ | B4 |
| PDF ממותג | — | — | template | — | — | B5 |

\* מכסת PSI קיימת לא משתמשת בתקציב visibility $1.

---

## 3. מודולים פעילים ב-Preview

| מצב | תיאור |
|-----|--------|
| **פעיל (mock)** | כל 6 המודולים ב-UI; הרצה שומרת `agency_check_runs` + `result_json` עם `isMockData: true` |
| **חסום בתשלום** | `google_visibility`, `ai_visibility` — `blocked_provider` עד `PROFESSIONAL_AUDIT_ALLOW_PAID=1` + טעינת DFS |
| **עתידי** | B3–B5 — רשומים ב-registry עם `phase` בלבד, לא מוצגים כפעילים שקריים |

---

## 4. בקרת תקציב (הצעה — לא מאושר לפרוד)

| מגבלה | ערך מוצע |
|--------|-----------|
| יומי | $5 |
| חודשי | $50 |
| לריצה | $0.50 |
| כלים ציבוריים | **$1/יום ללא שינוי** (visibility_free) |

Env עתידיים: `PROFESSIONAL_AUDIT_BUDGET_ENFORCE`, `PROFESSIONAL_AUDIT_ALLOW_PAID`, `PROFESSIONAL_AUDIT_MOCK` (ברירת מחדל mock).

---

## 5. Supabase

**שימוש נוכחי:** `agency_check_runs` הקיים — ללא migration חובה ב-B2.

שינוי schema אופציונלי (לא הוחל): הרחבת `status` ל-`queued|partial|skipped|blocked_by_budget` — כיום ממופה ל-`completed`/`failed` + פירוט ב-`result_json`.

---

## 6. אבטחה

- **Admin בלבד:** נתיב UI + POST runs + תוצאות.
- **Manager:** ללא פריט תפריט בדיקה מקצועית; ללא הרצה.
- **CSRF:** `x-adwrks-admin-action` על POST runs.
- **SSRF:** `normalizeProfessionalAuditUrl` + `isPublicHostname`.
- **אין HTML חיצוני** בתוצאות mock.

---

## 7. בדיקות

- `npx tsx --test src/lib/professional-audit/professional-audit.test.ts` — **PASS** (6)
- `npm run typecheck` — לאחר תיקון UI
- Production build — להריץ ב-CI Preview

---

## 8. בעלים — פעולות

| פעולה | קובץ |
|--------|------|
| מחיקת ליד QA | `agency-admin-qa-prod-lead-cleanup-*.sql` |
| TRUNCATE hardening (אופציונלי) | `agency-admin-phase-b1-service-role-leads-revoke-truncate*.sql` |
| DataForSEO / תקציב pro | לא להפעיל עד אישור נפרד |

---

## 9. צילומי מסך

לא צורפו ב-PR זה — לאחר Preview Ready בעלים יכול לבדוק `/admin/professional-audit/` ב-Preview URL של Vercel.