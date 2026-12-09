# PR #77 — Wave 2: QA סופי + מכסות/Cache מבוזרים

**PR:** https://github.com/Adwrks365/adwrks/pull/77  
**ענף:** `feat/public-tools-wave2-tags-leads`  
**סטטוס:** ממתין לאישור בעלים — **לא ממוזג**, **לא SQL בפרוד**

## Commit

עדכן ל-HEAD אחרי push (מכסות מבוזרות + תיקוני store/loopback).

## Preview

https://adwrks-git-feat-public-tools-wave2-tags-leads-adwrks.vercel.app  
(Deployment Protection — אימות מקומי: `npm run build` + `PORT=3470 npm run start`)  
**אחרי push:** Preview יישאר עם fail-closed עד החלת `public-wave2-scan-quota.sql` ו-`PUBLIC_SCAN_STORE=supabase` בפריוויו.

---

## 1. פתרון מומלץ — מכסה ו-Cache

| נושא | החלטה |
|------|--------|
| אחסון | **Supabase Postgres** (`public_scan_*`) — אותו פרויקט ADWRKS, **נפרד** מ-`visibility_*` |
| Redis/KV | **לא** |
| מכסה גלובלית | RPC אטומי + `pg_advisory_xact_lock`, לא `Map` בפרוד |
| Cache | `public_scan_result_cache` (JSON מצומצם, TTL נפרד לשגיאות) |
| inflight | מניעת סריקה כפולה לאותו מפתח |
| מקומי | `memory` (ברירת מחדל) — לא מדמה מכסה בין instances |

מסמך מפורט: `migration-audit/site-check/PR77_DISTRIBUTED_QUOTA_HE.md`  
SQL (ענף בלבד): `web/supabase/public-wave2-scan-quota.sql`

### מכסות (env)

- `PUBLIC_SCAN_VISITOR_DAILY_LIMIT` = 5  
- `PUBLIC_SCAN_TOOL_DAILY_LIMIT` = 50  
- `PUBLIC_SCAN_COMBINED_DAILY_LIMIT` = 100  
- `PUBLIC_SCAN_CACHE_TTL_SECONDS` = 3600  
- Kill switches: `PUBLIC_WAVE2_SCAN_DISABLED`, `PUBLIC_SCAN_TRACKING_TAGS_DISABLED`, `PUBLIC_SCAN_LEAD_READINESS_DISABLED`

### בידוד נראות (PR #71)

**ללא שינוי** תקציב $1, DataForSEO reserve, OpenAI, `visibility-budget.sql`, התנהגות site-check בתשלום.  
`npm run test:visibility-pg` → **VISIBILITY_PG_INTEGRATION_OK**

---

## 2. אבטחה

| דרישה | יישום |
|--------|--------|
| SSRF / DNS | `normalizePageSpeedTargetUrl` + pinning ב-fetch |
| Loopback fixtures | רק **לא** על Vercel (`VERCEL=1`); פרודקשן Vercel: `VERCEL=1` + `VERCEL_ENV=production` |
| מפתח מבקר | HMAC (`public-scan-visitor-key`) — ללא IP גולמי ב-DB |
| Fail closed | Preview/Production ללא Supabase מוגדר → 503 `shared_quota_not_configured` |
| Cookie מחיקה | לא עוקפת מכסה מבוזרת (מפתח מבקר מ-IP/headers Vercel + secret) |

---

## 3. QA אוטומטי (מקומי, פורט 3470, build עדכני)

| בדיקה | תוצאה |
|--------|--------|
| `npm run typecheck` + `npm run build` | PASS |
| Unit: validate-url, public-scan-memory, public-scan-store | PASS |
| `npm run test:public-scan-pg` (Docker מבודד) | PUBLIC_SCAN_PG_INTEGRATION_OK |
| `npm run test:visibility-pg` | VISIBILITY_PG_INTEGRATION_OK |
| `node scripts/qa-wave2-scan-api.mjs` | WAVE2_SCAN_API_OK |
| `node scripts/qa-wave2-security.mjs` | WAVE2_SECURITY_OK |
| `node scripts/qa-wave2-fixtures.mjs` | WAVE2_FIXTURE_MATRIX_OK |
| `node scripts/qa-wave2-distributed-quota.mjs` | WAVE2_DISTRIBUTED_QUOTA_OK |
| `node scripts/qa-pr73-public-tools.mjs` | PR73_TOOLS_SEO_OK |
| `node scripts/qa-pr68-site-check-smoke.mjs` | OK |
| `node scripts/qa-pr73-console.mjs` | CONSOLE_OK |

מקביליות / אטומיות בין instances — מכוסה ב-`public-wave2-scan-pg.integration.mjs` (8 חיבורים מקבילים).

צילומים: `migration-audit/site-check/wave2-screenshots/` (artifacts, לא ב-Git).

---

## 4. חסמים לפני פרסום

1. **אישור מפורש** להחלת `web/supabase/public-wave2-scan-quota.sql` על פרויקט Supabase (לא בוצע).  
2. Vercel Preview/Production: `PUBLIC_SCAN_STORE=supabase` + `SUPABASE_URL` + מפתח service role + (מומלץ) `PUBLIC_SCAN_QUOTA_SECRET`.  
3. Preview מוגן ב-SSO — QA מלא מול URL ציבורי דורש ביטול הגנה או הרצה ידנית אחרי התחברות.  
4. **לא merge** עד אישור בעלים.

### Rollback

- SQL: drop טבלאות/פונקציות `public_scan_*` (סדר ב-`PR77_DISTRIBUTED_QUOTA_HE.md`).  
- Env: `PUBLIC_WAVE2_SCAN_DISABLED=1` או `PUBLIC_SCAN_STORE=off` → כלים כבויים (fail closed בפרוד).

### עלות צפויה

שורות דקות + JSON ב-Postgres על Supabase קיים — **זניח**; אין API בתשלום ל-Wave 2.