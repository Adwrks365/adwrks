# PR #77 — מכסות ו-Cache מבוזרים ל-Wave 2

## פתרון מומלץ

**Supabase Postgres (אותו פרויקט ADWRKS)** עם טבלאות **`public_scan_*` נפרדות** מ-`visibility_*` — מחזור אותו דפוס RPC + `service_role` כמו PR #71, **בלי לגעת** בתקציב $1 / DataForSEO / OpenAI.

| רכיב | מקור |
|------|------|
| RPC דרך REST | כמו `visibility-budget.ts` → `/rest/v1/rpc/` |
| מפתח מבקר HMAC | כמו `visibility-visitor-key.ts` (ללא IP גולמי ב-DB) |
| inflight + cache JSON | כמו `visibility_result_cache` / `visibility_inflight_requests` |
| בדיקות PG מבודדות | כמו `visibility-budget-pg.integration.mjs` |

**אין** Redis/KV/ספק חיצוני.

## מכסות (ברירת מחדל, ניתנות ל-env)

| משתנה | ברירת מחדל |
|--------|------------|
| `PUBLIC_SCAN_VISITOR_DAILY_LIMIT` | 5 / מבקר / כלי / יום |
| `PUBLIC_SCAN_TOOL_DAILY_LIMIT` | 50 / כלי / יום |
| `PUBLIC_SCAN_COMBINED_DAILY_LIMIT` | 100 / שני הכלים / יום |
| `PUBLIC_SCAN_CACHE_TTL_SECONDS` | 3600 |
| `PUBLIC_SCAN_ERROR_CACHE_TTL_SECONDS` | 120 |
| `PUBLIC_SCAN_INFLIGHT_TTL_SECONDS` | 90 |

## בחירת store

- **מקומי (`npm run start`):** `memory` גם אם יש `SUPABASE_*` ב-.env — אלא אם `PUBLIC_SCAN_STORE=supabase`.  
- **Vercel preview/production (`VERCEL=1`):** `supabase` כשיש credentials; אחרת `off` (fail closed).  
- **`VERCEL_ENV=production` לבד** (ללא `VERCEL=1`) לא נחשב deploy — מאפשר QA מקומי עם loopback fixtures.

## הפעלה

1. **`PUBLIC_SCAN_STORE=supabase`** (אופציונלי במפורש; בפריוויו/פרוד נבחר אוטומטית כשיש credentials) + `SUPABASE_URL` + `SUPABASE_SECRET_KEY` (או service role).
2. החל SQL: `web/supabase/public-wave2-scan-quota.sql` — **רק אחרי אישור**, לא בפרוד עדיין.
3. אופציונלי: `PUBLIC_SCAN_QUOTA_SECRET` (HMAC מבקר); אחרת נפילה ל-`SITE_CHECK_USAGE_SECRET`.
4. Kill switches: `PUBLIC_SCAN_TRACKING_TAGS_DISABLED`, `PUBLIC_SCAN_LEAD_READINESS_DISABLED`, `PUBLIC_WAVE2_SCAN_DISABLED`.

**Rollback SQL:** `drop table public_scan_* cascade` + drop functions (לפי סדר תלות).

## התנהגות

- **Cache hit** → ללא צריכת מכסה, ללא סריקה.
- **Fail closed** ב-Vercel preview/production אם אין Supabase מוגדר (`shared_quota_not_configured`).
- **מקומי:** `memory` backend (לא נחשב מכסה גלובלית).
- **לא** משתמש ב-`Map` כמכסה גלובלית בפרוד.

## עלות צפויה

שורות דקות ב-Postgres (מבקרים + cache JSON מצומצם) — זניח ביחס ל-Supabase Pro קיים; אין עלות API בתשלום.

## QA

```bash
cd web
npm run test:public-scan-pg   # DB מבודד / Docker אופציונלי
npx tsx --test src/lib/public-scan/public-scan-memory.test.ts
```

רגרסיה נראות: `npm run test:visibility-pg` — **ללא שינוי** `visibility-budget.sql`.