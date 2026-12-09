# PR #74 — Phase B1 Admin Foundation — דוח מסירה

**Repository:** [Adwrks365/adwrks](https://github.com/Adwrks365/adwrks)  
**PR:** [#74](https://github.com/Adwrks365/adwrks/pull/74)  
**ענף:** `feat/phase-b1-admin-foundation`  
**Supabase (בידוד):** `zdtdypwndphsytdsckto` — **לא הוחל SQL בפרודקשן**  
**Vercel:** `adwrks/adwrks` · `prj_Dire1pDrvlntJZUJ2mSko54FxnYY`  

> **Commit SHA:** `f5af2d143a9a72abb9de4a7dad8c3e3d9e347879` (על גבי מיזוג `9e0e42e` עם `main` ב-`5a21b2f`).  
> **עצירה:** אין merge, אין החלת SQL בפרויקט החי, אין מנהל אמיתי, `AGENCY_LEADS_STORE` נשאר כבוי בפרודקשן.

---

## 1. סנכרון עם `main`

| פריט | סטטוס |
|------|--------|
| מיזוג `origin/main` → ענף פיצ'ר | בוצע (קומיט מיזוג `9e0e42e`) |
| קומיטי Phase B1 מקוריים | נשמרו (3 קומיטים לפני המיזוג) |
| Force push | לא בוצע |

### קונפליקטים שנפתרו

- `web/src/app/globals.css` — נשמר **main** (כלי ציבור / Wave 2); עיצוב Admin הועבר ל-`web/src/styles/admin-console.css`.
- `web/package.json` / lockfile — מיזוג אוטומטי (תלויות Supabase + סקריפטים PR73–77 + `audit:agency-admin-sql`).

### רכיבי main שנשמרו (PR #73, #75, #76, #77)

- מרכז כלים, תשתית Wave 2, middleware עם **bypass ל-`/admin` לפני** `isRoutablePathname` (ללא עקיפת Auth).
- Resend, טפסי ציבור, תקציב נראות, מכסות public scan — **ללא שינוי מדיניות** במסגרת PR זה.

### תיקון מבנה נתיב Admin (נוסף במסירה זו)

- נתיב `/admin` היה מחוץ ל-`[locale]/layout` וללא `<html>/<body>` → שגיאת Next.js.
- הועבר תחת Route Group `web/src/app/(agency-admin)/` עם `layout.tsx` ייעודי (מסמך HTML נפרד מהאתר הציבורי).

---

## 2. מבנה מערכת הניהול (Phase B1)

```
web/src/app/(agency-admin)/
  layout.tsx          # html/body, noindex, admin-console.css
  admin/
    login/            # התחברות (ללא הרשמה ציבורית)
    (protected)/      # session + AdminShell
      page.tsx        # סקירה כללית
      leads/          # רשימה + [leadId] פרטים
      history/        # agency_check_runs (קריאה בלבד)

web/src/components/admin/
  AdminShell(.tsx|Client), AdminDashboard, AdminLeadsWorkspace,
  AdminLeadDetail, AdminCheckHistory, AdminLoginForm, admin-fetch.ts

web/src/lib/admin/
  auth, supabase-server, agency-lane, lead-status, lead-sources,
  lead-from-contact, leads-server, leads-query, login-rate-limit, admin-csrf

web/src/app/api/admin/
  login, logout, dashboard, leads, leads/[leadId], check-runs
```

**מודולים שהוסרו מ-UI (לא B2):** `pro-audit`, `reports`, `settings`, `usage` — אין כפתורים ללא פעולה.

---

## 3. מודל הרשאות

| תפקיד | גישה |
|--------|------|
| אנונימי | אין גישה ל-API/מסכים מוגנים |
| `authenticated` ללא שורה ב-`agency_admin_profiles` | נדחה |
| `is_active = false` או משתמש מושבת (`banned_until`) | נדחה |
| `manager` | קריאה בלבד (לידים, דשבורד, היסטוריה) |
| `admin` | עדכון סטטוס/הערות (PATCH + CSRF) |

**אבטחה יישומית:** אימות session בצד שרת (`getUser`), בדיקת פרופיל בכל API, `Cache-Control: no-store` לנתיבי admin, `noindex` ב-metadata, CSRF (`x-adwrks-admin-action: 1` + origin/referer), מניעת IDOR על `data_lane`, הודעות login כלליות, אין `service_role` בצד לקוח.

**Rate limit התחברות:** RPC מבוסס Postgres (`agency_admin_login_*`) — לא Map מקומי; כשל RPC → fail-open זמני (מתועד).

**MFA:** לא מיושם ב-B1; Supabase Auth תומך ב-MFA לעתיד — ללא שינוי הגדרות Auth גלובליות בשלב זה.

---

## 4. SQL (עדכון — לא הוחל בחי)

קובץ: `web/supabase/agency-admin-phase-b1.sql`

- טבלאות: `agency_admin_profiles`, `agency_leads`, `agency_check_runs`, `agency_lead_events`, טבלת ניסיונות login + RPC.
- שדות לידים: `form_id`, `service_slug`, `marketing_source`, `data_lane`, `idempotency_key`, סטטוסים בעברית ב-UI / ערכים טכניים ב-DB.
- RLS: `anon` ללא גישה; `admin`/`manager` לפי תפקיד; מניעת הרמת הרשאות עצמית.
- אינדקסים לחיפוש, תאריכים, סטטוס, lane.
- **לא נגענו ב:** `visibility_*`, `public_scan_*`, `article_rating_*`.

**בידוד Preview/Production:**

- `AGENCY_DATA_LANE=preview` (או `qa`) → שורות `data_lane = preview`; אחרת `prod`.
- סינון חובה בכל שאילתות API (`fetchLeadsPage`, dashboard, check-runs).
- RLS לפי תפקיד; **lane לא נאכף ב-RLM** — נאכף באפליקציה (לשקול policy עתידית).

**Rollback:** מתועד בראש הקובץ SQL.

**אימות מקומי:** `npm run audit:agency-admin-sql` → OK.

---

## 5. מיפוי מקורות פניות

מקור אמת לכלים: `web/src/lib/tools/catalog.ts` + `lead-sources.ts` / `lead-from-contact.ts`.

| מזהה טופס (`formId`) | שימוש |
|----------------------|--------|
| `homepage-contact` | טופס דף הבית |
| `contact-page` | צור קשר |
| `article-sidebar` | מאמרים |
| `contextual-popup` | פופאפים (הקשר מותר) |
| `site-check` | בדיקת אתר/נראות → `toolId: visibility_check` |

**הפרדה נשמרת:** `pagePath`, `formId`, `toolId` (מנתיב + catalog), `service_slug` (מקידומות שירות), `marketing_source` (UTM/gclid או «לא ידוע»).

**לא נשמרים:** נתוני מחשבון כספיים; ליד רק אחרי **שליחת טופס מפורשת** (`/api/contact` + `after(persist…)`).

טפסי שירות / מרכז כלים / PageSpeed / תגי מדידה / מוכנות לידים — עוברים אותו צינור contact עם `pagePath` לזיהוי כלי.

---

## 6. מנגנון שמירת לידים

- `AGENCY_LEADS_STORE !== supabase` → no-op (פרודקשן כבוי).
- שמירה ב-`after()` ב-`contact/route.ts` (לא `void` לפני תגובה).
- Timeout 12s, לוג ללא PII, `idempotency_key` + `ignoreDuplicates`.
- כשל DB **לא** חוסם מייל Resend.

---

## 7. יכולות חדשות (B1)

- התחברות / התנתקות, לוח KPI אמיתי (כשה-store פעיל), CRM לידים עם חיפוש/סינון/מיון/pagination בצד שרת.
- מסך פרטי פנייה, הערות פנימיות, סטטוסים בעברית.
- היסטוריית `agency_check_runs` (רשימה, ללא סריקות חדשות).
- עיצוב SaaS RTL ב-`admin-console.css`, סקלטונים/empty states.

---

## 8. בדיקות שבוצעו locally

| בדיקה | תוצאה |
|--------|--------|
| `npm run audit:agency-admin-sql` | OK |
| `npm run typecheck` (`NODE_ENV=development`, devDeps) | OK |
| Unit: `src/lib/admin/*.test.ts` (9) | 9/9 pass |
| `npm run build` | **נכשל** — `/_global-error` + `useContext` (סביבת Node **v26.7**; `engines` דורש `<26`). Vercel/CI בדרך כלל Node 20 — יש לאמת שם. |
| `test:agency-admin-pg` | דורש `TEST_DATABASE_URL` מבודד (לא Supabase חי) — לא הורץ כאן |
| רגרסיה PR68 / Tags E2E / PR73–77 / Visibility PG | **ממתין** ל-Preview build + שרת; לא הורץ מול פרודקשן בתשלום |

### בדיקות אבטחה (כיסוי נוכחי)

| נושא | כיסוי |
|------|--------|
| CSRF header/origin | unit `admin-csrf.test.ts` + יישום ב-PATCH |
| מיפוי ליד/מקור | unit |
| Login rate limit / 401 / RLS / CSRF HTTP / IDOR | יש סקריפט integration PG + יש לבצע מול DB מבודד לאחר SQL |
| Privilege escalation | מדיניות SQL + `requireAgencySession('admin')` על מוטציות |

---

## 9. צילומי מסך (נתוני QA — ללא Supabase מקומי)

נשמרו ב-repo:

- `migration-audit/site-check/screenshots-pr74/pr74-admin-login-desktop-fixed.png`
- `migration-audit/site-check/screenshots-pr74/pr74-admin-login-mobile.png`

מצב: הודעת «Supabase לא הוגדר» — מסמן סביבת dev ללא מפתחות (מכוון). Preview עם env יציג טופס login מלא.

---

## 10. Preview

לאחר `git push` לענף — Vercel יבנה Preview ל-PR #74.  
קישור: [PR #74 checks / deployment](https://github.com/Adwrks365/adwrks/pull/74) (Deployment URL יופיע ב-GitHub לאחר הדחיפה).

---

## 11. משתני סביבה נדרשים (Preview בלבד לבדיקה)

| משתנה | תפקיד |
|--------|--------|
| `SUPABASE_URL` | פרויקט `zdtdypwndphsytdsckto` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth לקוח |
| `SUPABASE_SERVICE_ROLE_KEY` | שמירת לידים בשרת בלבד |
| `AGENCY_LEADS_STORE` | `supabase` רק Preview/מבודד — **לא production** |
| `AGENCY_DATA_LANE` | `preview` ב-Preview, `prod` בפרודקשן (אחרי אישור) |

קיימים: `RESEND_*` לטפסים (ללא שינוי).

---

## 12. Bootstrap מנהל ראשון (לא בוצע)

1. Supabase Dashboard → Authentication → צור משתמש (אימייל/סיסמה).
2. לאחר החלת SQL: `INSERT INTO agency_admin_profiles (user_id, role, display_name, is_active) VALUES ('…', 'admin', 'שם', true);`
3. התחברות ב-`/admin/login/`.
4. לבטל גישה: `is_active = false` או מחיקת שורת פרופיל.

**אין** אימייל/סיסמה בקוד.

---

## 13. חסמים שנותרים

- [ ] אישור בעלים להחלת `agency-admin-phase-b1.sql` ב-`zdtdypwndphsytdsckto`
- [ ] הפעלת `AGENCY_LEADS_STORE` רק ב-Preview לאחר SQL
- [ ] יצירת מנהל ראשון בפועל
- [ ] רגרסיה מלאה §15 על Preview + בדיקות RLS עם sessions אמיתיים
- [ ] אימות `npm run build` ב-CI (Node 20)
- [ ] צילומי Shell מלאים (דשבורד/לידים) עם נתוני mock לאחר SQL+Preview
- [ ] RLS לפי `data_lane` ב-Postgres (אופציונלי, מומלץ)

---

## 14. Git — קומיט מסירה

```
f5af2d143a9a72abb9de4a7dad8c3e3d9e347879
feat(admin): complete Phase B1 console, CRM leads, and hardened auth
```

**Push:** לענף `feat/phase-b1-admin-foundation` (ללא force) — לאחר push, בדיקת Preview ב-Vercel.