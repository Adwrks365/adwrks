# PR #77 — פתרון גישת Supabase (ADWRKS בלבד)

**פרויקט יעד יחיד:** `zdtdypwndphsytdsckto` (adwrks.co.il)  
**לא לשימוש:** NexEstate `ynpdtbgmbunntckqmcaf`, Insytix, לקוחות אחרים.

---

## מצב נוכחי בסביבת העבודה

| מקור | מה רואים |
|------|-----------|
| `SUPABASE_ACCESS_TOKEN` (משתנה מערכת) | מחובר לחשבון שמציג רק NexEstate ב-`supabase projects list` |
| `NEXESTATE_SUPABASE_MCP_TOKEN` | ייעודי ל-NexEstate — **לא לגעת** |
| Cursor MCP בפרויקט זה (לפני התיקון) | לא היה `mcp.json` — הופיע שרת NexEstate מפרויקט אחר |
| `web/supabase/.temp/linked-project.json` | כבר מצביע על `zdtdypwndphsytdsckto` / adwrks.co.il (מקומי בלבד) |
| PR #71 (היסטורי) | `supabase link --project-ref zdtdypwndphsytdsckto` + `db query --remote` תחת **חשבון Adwrks** |

**אי-התאמה:** טוקן CLI/MCP פעיל ≠ ארגון Adwrks → 403 על `zdtdypwndphsytdsckto`.

---

## אפשרות A — MCP ייעודי ל-ADWRKS (Cursor)

נוסף ב-repo: `.cursor/mcp.json` — שרת `supabase-adwrks` עם `--project-ref=zdtdypwndphsytdsckto` בלבד.

### פעולות ידניות (בלי להדביק secrets בצ'אט)

1. **מסך:** [Supabase Account → Access Tokens](https://supabase.com/dashboard/account/tokens)  
   - התחברות עם החשבון שבו פרויקט **adwrks.co.il** (לא חשבון NexEstate).
2. **יצירת טוקן:** שם למשל `cursor-mcp-adwrks-readonly`  
   - הרשאות: גישה לפרויקטים בארגון Adwrks; ל-read-only MCP מספיק גישת קריאה; ל-CLI `db query` נדרש גם **database write** על הפרויקט.
3. **שמירה מקומית (Windows):**  
   - `הגדרות → מערכת → אודות → הגדרות מערכת מתקדמות → משתני סביבה`  
   - משתנה **משתמש** חדש: `ADWRKS_SUPABASE_ACCESS_TOKEN` = הטוקן (לא לשתף, לא ל-Git).
4. **אימות זהות פרויקט:**  
   - Reload חלון Cursor על repo `adwrks-wordpress-migration`.  
   - בטרמינל (PowerShell), **זמנית**:
     ```powershell
     $env:SUPABASE_ACCESS_TOKEN = $env:ADWRKS_SUPABASE_ACCESS_TOKEN
     cd web
     npx supabase@latest projects list
     ```
   - חייב להופיע **`zdtdypwndphsytdsckto`** עם שם **adwrks.co.il**.  
   - אם מופיע רק NexEstate — **עצור**; זה הטוקן הלא נכון.
5. **NexEstate:** אל תשנה `NEXESTATE_SUPABASE_MCP_TOKEN` ואל תדרוס `SUPABASE_ACCESS_TOKEN` הגלובלי אם NexEstate צריך אותו — השתמש ב-`ADWRKS_*` רק בתוך repo זה / בסשן Adwrks.

> MCP מוגדר `--read-only` — **לא** מחליף הרצת SQL להתקנה; ל-apply השתמש ב-B או C.

---

## אפשרות B — Supabase CLI (כמו PR #71)

1. **מסך:** אותו Access Token (עם הרשאת **database write**).
2. **משתנה מקומי:** `ADWRKS_SUPABASE_ACCESS_TOKEN` (כמו למעלה).  
   אופציונלי ל-apply דרך `pg`: `VISIBILITY_SUPABASE_DB_URL` ב-`web/.env.local` (ב-gitignore) — מחרוזת חיבור **ישירה** מ-Dashboard של **zdtdypwndphsytdsckto** בלבד (Project Settings → Database → URI; חייב להכיל ref `zdtdypwndphsytdsckto`).
3. **Link (פעם אחת לפרויקט):**
   ```powershell
   cd web
   $env:SUPABASE_ACCESS_TOKEN = $env:ADWRKS_SUPABASE_ACCESS_TOKEN
   npx supabase@latest link --project-ref zdtdypwndphsytdsckto
   ```
4. **Audit + Apply + Verify:**
   ```powershell
   $env:SUPABASE_URL = "https://zdtdypwndphsytdsckto.supabase.co"
   # SUPABASE_SECRET_KEY מ-Vercel או Dashboard (אל תדביק בצ'אט)
   $env:SUPABASE_SECRET_KEY = "..."  # מקומי בלבד
   $env:VISIBILITY_SUPABASE_DB_URL = "..." # אם משתמשים ב-apply דרך pg

   node scripts/verify-supabase-visibility-target.mjs
   npm run audit:public-scan-sql
   npm run apply:public-scan-sql
   npm run verify:public-scan-sql
   npm run test:visibility-pg
   ```
5. **אימות ref:** `verify-supabase-visibility-target.mjs` מדפיס `expectedRef: zdtdypwndphsytdsckto` בלי סודות.

---

## אפשרות C — SQL Editor (ללא CLI)

### להחלה

1. **מסך:** [Supabase Dashboard → adwrks.co.il → SQL Editor](https://supabase.com/dashboard/project/zdtdypwndphsytdsckto/sql/new)  
2. ודא בפינה העליונה שהפרויקט הוא **adwrks.co.il** / ref **`zdtdypwndphsytdsckto`** — לא פרויקט אחר.  
3. העתק **את כל התוכן** מהקובץ ב-repo (HEAD `4ceda04+`):

   `web/supabase/public-wave2-scan-quota.sql`

   (כולל `quota_lane` ל-`preview` / `prod`, RLS, RPC, grants ל-`service_role` בלבד.)

4. Run פעם אחת. אין migrations אוטומטיים נוספים.

### אימות read-only אחרי ההרצה

הרץ ב-SQL Editor את:

`web/supabase/public-wave2-scan-quota-verify.sql`

**צפוי:**

- 5 טבלאות `public_scan_*`
- 5 פונקציות `public_scan_*` (כולל `purge_expired`)
- `rls_enabled` = true לכל הטבלאות
- `anon_begin_scan_execute` = **false**
- `service_role_begin_scan_execute` = **true**
- עמודת `quota_lane` ב-`public_scan_visitor_daily`
- ספירת `visibility_%` ו-`article_rating%` **ללא ירידה** לעומת לפני ההחלה

### אימות REST (אחרי SQL)

על מכונה עם `SUPABASE_URL` + `SUPABASE_SECRET_KEY` של אותו פרויקט:

```powershell
cd web
npm run verify:public-scan-sql
```

כולל smoke ב-lane `preview` ורגרסיה `visibility_consume_visitor_check` ב-lane `qa`.

---

## אחרי שיש גישה — המשך PR #77

1. Redeploy Preview (ענף `feat/public-tools-wave2-tags-leads`) — env כבר הוגדרו.  
2. בדיקת GET/POST לשני כלי Wave 2 ב-Preview (עם SSO).  
3. Cache hit + lane `preview` נפרד מ-`prod`.  
4. **לא** merge, **לא** Production env, **לא** שינוי `visibility_*`.

---

## Rollback (תזכורת)

Kill switch → `PUBLIC_WAVE2_SCAN_DISABLED=1` ב-Preview.  
הסרת SQL רק באישור מפורש — ראה `PR77_SUPABASE_PREVIEW_DELIVERY_HE.md`.