# PR #77 — Supabase + Preview Validation (מסירה)

**PR:** https://github.com/Adwrks365/adwrks/pull/77  
**ענף:** `feat/public-tools-wave2-tags-leads`  
**סטטוס:** Preview env הוגדר — **SQL בפרויקט החי דורש הרצה עם גישת DB** (ראה §3)

---

## 1. אימות פרויקט Supabase

| בדיקה | תוצאה |
|--------|--------|
| יעד מאושר | `zdtdypwndphsytdsckto` (adwrks.co.il) |
| `web/supabase/.temp/linked-project.json` | `ref: zdtdypwndphsytdsckto`, `name: adwrks.co.il` |
| Supabase MCP ב-Cursor | **נעצר** — מחובר ל-`ynpdtbgmbunntckqmcaf` (NexEstate) — **לא בשימוש** |
| Supabase CLI (`projects list` בסשן זה) | רק NexEstate — `db query` ל-ADWRKS → **403** |
| Vercel Preview | `SUPABASE_URL` + `SUPABASE_SECRET_KEY` כבר קיימים (Production + Preview) |

**מסקנה:** אין להשתמש ב-MCP/CLI של חשבון NexEstate. החלת SQL מאושרת רק דרך `VISIBILITY_SUPABASE_DB_URL` (postgres ישיר, מכיל `zdtdypwndphsytdsckto`) או Dashboard/CLI תחת חשבון Adwrks.

---

## 2. סקירת SQL לפני החלה

קובץ: `web/supabase/public-wave2-scan-quota.sql`

| דרישה | סטטוס |
|--------|--------|
| טבלאות `public_scan_*` בלבד (5) | ✓ |
| RPC `public_scan_*` בלבד | ✓ |
| ללא שינוי `visibility_*` / `article_rating_*` | ✓ |
| RLS על כל הטבלאות | ✓ |
| `REVOKE` anon/authenticated; `GRANT EXECUTE` ל-`service_role` | ✓ |
| `SECURITY DEFINER` + `search_path = public` | ✓ |
| בידוד Preview/Prod | `quota_lane` ∈ (`prod`, `preview`) |
| ניקוי cache + inflight שפגו | `public_scan_purge_expired()` — נקרא ב-`read_quota` / `begin_scan` |
| ניקוי מוני יום ישנים | שורות עם `day < current_date - 35 days` |
| מגבלת payload | `octet_length(payload::text) <= 65536` ב-`finish_scan` |
| התקנה חוזרת | `IF NOT EXISTS` / `CREATE OR REPLACE` |

### Rollback (רק באישור מפורש)

```sql
drop function if exists public.public_scan_abort_scan(text, text, uuid);
drop function if exists public.public_scan_finish_scan(text, text, uuid, jsonb, text, integer, integer);
drop function if exists public.public_scan_begin_scan(text, date, text, text, text, uuid, integer, integer, integer, integer, integer);
drop function if exists public.public_scan_read_quota(text, date, text, text, integer, integer, integer);
drop function if exists public.public_scan_purge_expired();
drop table if exists public.public_scan_inflight cascade;
drop table if exists public.public_scan_result_cache cascade;
drop table if exists public.public_scan_combined_daily cascade;
drop table if exists public.public_scan_tool_daily cascade;
drop table if exists public.public_scan_visitor_daily cascade;
```

1. Kill: `PUBLIC_WAVE2_SCAN_DISABLED=1` (Preview).  
2. אין מחיקת טבלאות אוטומטית בשגיאה.

---

## 3. החלת SQL — מצב בפועל

**לא הוחל אוטומטית בסשן זה** — אין `VISIBILITY_SUPABASE_DB_URL` בסביבת העבודה ואין הרשאות CLI ל-ADWRKS.

**הרצה מאושרת (בעלים / מכונה עם סיסמת DB):**

```bash
cd web
set SUPABASE_URL=https://zdtdypwndphsytdsckto.supabase.co
set SUPABASE_SECRET_KEY=...   # service_role — לא להדפיס
set VISIBILITY_SUPABASE_DB_URL=postgresql://postgres.[ref]:[PASSWORD]@...  # חייב לכלול zdtdypwndphsytdsckto

node scripts/verify-supabase-visibility-target.mjs
npm run audit:public-scan-sql
npm run apply:public-scan-sql
npm run verify:public-scan-sql
```

אימות post-apply כולל: 5 טבלאות, RPC, RLS, `anon` חסום, `service_role` מורשה, smoke ב-lane `preview`, רגרסיה `visibility_consume_visitor_check` ב-lane `qa`.

---

## 4. Vercel Preview (ענף PR בלבד)

הוגדרו (ללא ערכי סוד בדוח):

| משתנה | הערה |
|--------|------|
| `PUBLIC_SCAN_STORE` | `supabase` |
| `PUBLIC_SCAN_QUOTA_LANE` | `preview` — מבודד מ-`prod` ב-DB |
| `PUBLIC_SCAN_VISITOR_DAILY_LIMIT` | 5 |
| `PUBLIC_SCAN_TOOL_DAILY_LIMIT` | 50 |
| `PUBLIC_SCAN_COMBINED_DAILY_LIMIT` | 100 |
| `PUBLIC_SCAN_CACHE_TTL_SECONDS` | 3600 |
| `ADWRKS_SCAN_QUOTA_SECRET` | Secret (Vercel לא מאפשר `PUBLIC_*` כ-Secret) |
| `SUPABASE_URL` / `SUPABASE_SECRET_KEY` | קיימים — **לא שונו** |
| `VISIBILITY_*` | **לא שונו** |

Kill switches (קיימים בקוד): `PUBLIC_WAVE2_SCAN_DISABLED`, `PUBLIC_SCAN_TRACKING_TAGS_DISABLED`, `PUBLIC_SCAN_LEAD_READINESS_DISABLED`.

**Redeploy:** push לענף אחרי commit lane + סקריפטים.

---

## 5. בידוד Preview מפרודקשן

- שורות מכסה ו-cache נשמרות עם `quota_lane = preview` (Preview) מול `prod` (Production עתידי).
- מפתח מבקר ב-Preview משתמש ב-`ADWRKS_SCAN_QUOTA_SECRET` (נפרד מפרוד אם יוגדר שם ערך אחר בעת rollout).
- QA מיצוי מכסות: `npm run test:public-scan-pg` (Docker מקומי) — לא עומס על DB חי.

---

## 6. אינטגרציה אמיתית אחרי SQL + Redeploy

1. Preview URL (עם Deployment Protection — ללא שינוי):  
   https://adwrks-git-feat-public-tools-wave2-tags-leads-adwrks.vercel.app  
2. לפני SQL: POST לכלים → `shared_quota_not_configured` / כשל RPC — צפוי.  
3. אחרי SQL + redeploy:  
   - GET `/api/tracking-tags/` → `store: supabase`, `remaining` מספרי.  
   - POST פעמיים לאותו URL ציבורי → השנייה `cached: true`, מכסה לא נצרכת פעמיים.  
   - `node scripts/qa-wave2-distributed-quota.mjs` מול Preview (ידני אחרי התחברות SSO).

---

## 7. תחזוקת נתונים

- **בכל קריאת מכסה/סריקה:** `public_scan_purge_expired()` מנקה cache/inflight שפג תוקף + מוני יום מעל 35 יום.
- **אחסון צפוי:** עשרות–מאות שורות/יום; JSON מוגבל 64KB לרשומה; ללא HTML גולמי.

---

## 8. רגרסיה

| בדיקה | תוצאה |
|--------|--------|
| `npm run test:visibility-pg` | VISIBILITY_PG_INTEGRATION_OK |
| `npm run test:public-scan-pg` | PUBLIC_SCAN_PG_INTEGRATION_OK (עם lane) |
| שינוי `visibility-budget.sql` | לא |

---

## 9. חסמים לפרסום

1. **החלת SQL** על `zdtdypwndphsytdsckto` (פקודה למעלה).  
2. **אימות Preview** ידני אחרי redeploy (SSO).  
3. **אין merge** / **אין שינוי Production env** / **אין rollout `prod` lane בפרוד** עד אישור נפרד.

---

## 10. עלות תשתית

זניחה (שורות Postgres על Supabase קיים); אין API בתשלום ל-Wave 2.