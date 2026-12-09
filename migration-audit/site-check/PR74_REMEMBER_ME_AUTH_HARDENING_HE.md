# PR #74 — Remember Me, CSRF, Password Manager (מסירה)

**Branch:** `feat/phase-b1-admin-foundation`  
**Baseline:** `b241e3b`  
**PR:** [#74](https://github.com/Adwrks365/adwrks/pull/74)

## סיבת שורש — למה Remember me לא עבד אחרי `adwrks_admin_remember`

1. **אין רענון session ב-middleware לנתיבי admin** — אחרי סגירת דפדפן / פקיעת access token, `getUser()` ב-Server Components מפעיל refresh, אבל `cookies().set` ב-RSC נכשל בשקט (`setAll` נבלע ב-`catch`). ללא כתיבת cookies על ה-response, הסשן נראה כמת אף כש-refresh token עדיין בדפדפן.
2. **מדיניות cookie לא עקבית** — `@supabase/ssr` כופה `maxAge` של ~400 יום בכל כתיבת auth cookie. בלי "זכור אותי" זה יצר cookies מתמשכים (לא session); עם "זכור אותי" הרענון ב-RSC לא החיל מחדש את 30 הימים על ה-response.
3. **`/api/admin/*` לא עבר ב-matcher** — מוטציות API לא קיבלו רענון דרך edge; עמודי `/admin/` כן, אבל refresh אחרי אתחול מחדש תלוי בעיקר בטעינת עמוד.

**לא שורש (אבל חשוב ל-UAT):** מעבר בין **Deployment URL** ל-**Branch Preview URL** (`*.vercel.app` שונים) = cookies host-only שונים → סשן לא נשמר בין הכתובות. יש להשתמש באותה כתובת Preview לכל מחזור בדיקה.

## התיקון

| רכיב | שינוי |
|------|--------|
| `auth-cookie-policy.ts` | מדיניות מרכזית: session מסיר `maxAge`/`expires`; remember = 30 יום; marker `adwrks_admin_remember` |
| `admin-session-middleware.ts` | `getUser()` + `setAll` על `NextResponse` ל-`/admin*` ו-`/api/admin*` |
| `middleware.ts` | matcher כולל `api/admin`; רענון לפני שאר הלוגיקה |
| `supabase-server.ts` | `setAll` משתמש במדיניות; `loginRememberMe` ב-login |
| `login/route.ts` | marker אחרי הצלחה; cookies דרך מדיניות משותפת |
| `admin-csrf.ts` | ביטול `*.vercel.app` גלובלי; רק prod + `VERCEL_URL` + `VERCEL_BRANCH_URL` + `AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS` |
| Login UX | `credentials: "same-origin"`, `name`/`id`/`autocomplete` למנהלי סיסמאות (ללא אחסון סיסמה באפליקציה) |

## מדיניות תוקף cookies

| מצב | Auth cookies (Supabase) | `adwrks_admin_remember` |
|-----|-------------------------|-------------------------|
| זכור אותי | `Max-Age` = 30 יום (2 592 000 שניות), `Path=/`, `SameSite=Lax`, `Secure` ב-production | `1`, אותו תוקף, `HttpOnly` |
| ללא זכור אותי | ללא `Max-Age` / `Expires` (session עד סגירת דפדפן) | נמחק ב-login / logout |
| Logout | מוסרים ב-`signOut` + מחיקת marker | נמחק |
| Refresh | middleware + route handlers מחילים אותה מדיניות לפי marker | — |

כפוף גם לתוקף refresh/JWT בפרויקט Supabase. משתמש מושבת / `is_active=false` / lane לא תואם — `getAgencySession` מחזיר null (לא נכנס / לא ממשיך).

## CSRF — תוצאות אוטומטיות

`npx tsx --test src/lib/admin/admin-csrf.test.ts src/lib/admin/auth-cookie-policy.test.ts` → **9/9 PASS**

- Production origin — מאושר  
- `VERCEL_BRANCH_URL` — מאושר (בסביבה עם env)  
- `AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS` — מאושר  
- `https://evil-random.vercel.app` — **נדחה**  
- `https://evil.example` — **נדחה**

**Preview חי (PATCH לידים עם סשן):** לא בוצע מהסוכן (אין credentials). לאחר deploy — לאשר שמירה מ-modal ללא 403 כש-Origin = Branch URL של Vercel.

## Build

- `node scripts/production-build-node20-docker.mjs`  
- Image: `node:22.13.1-bookworm-slim`  
- `NODE_ENV=production` בפנים  
- **PRODUCTION_BUILD_DOCKER_OK**

## QA — מה בוצע בפועל

| בדיקה | סטטוס |
|--------|--------|
| `npm run typecheck` | PASS |
| Unit tests (CSRF + cookie policy) | PASS (9) |
| Production build (Node 22 Docker) | PASS |
| התחברות / logout / modal / PATCH Preview | לא בוצע בסוכן |
| Remember me אחרי סגירת דפדפן | **נדרש UAT ידני** באותה כתובת Preview |
| Chrome Password Manager | לא בוצע בסוכן (סמנטיקת טופס עודכנה בקוד) |

## בדיקות ידניות שנותרות (בעלים)

1. התחברות עם "זכור אותי" → סגירת דפדפן מלא → פתיחה באותה `VERCEL_BRANCH_URL` → עדיין בדשבורד.  
2. התחברות בלי "זכור אותי" → סגירת דפדפן → צריך login מחדש.  
3. Logout בשני המצבים.  
4. שמירת הערות / סטטוס מ-modal על Preview (ללא CSRF 403).  
5. מנהל read-only — PATCH נדחה.  
6. שמירת סיסמה ב-Chrome אחרי login מוצלח (אופציונלי).

## הגבלות שנשמרו

ללא שינוי SQL / RLS / Auth גלובלי / Production env / אתר ציבורי / merge.

## Preview

לאחר push ל-`feat/phase-b1-admin-foundation` — Vercel Preview של PR #74.  
ודא ב-Vercel ש-`VERCEL_BRANCH_URL` זמין (ברירת מחדל). אופציונלי: `AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS` לכתובת deployment ייעודית אם שונה מ-branch URL.