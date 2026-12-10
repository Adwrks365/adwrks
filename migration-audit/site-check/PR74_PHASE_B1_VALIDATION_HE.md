# PR #74 — אימות Build, אבטחה ו-RLS (Phase B1)

**ענף:** `feat/phase-b1-admin-foundation`  
**בסיס דוח:** `PR74_PHASE_B1_DELIVERY_HE.md`  
**מגבלות:** ללא SQL בחי, ללא merge, ללא מנהל אמיתי.

---

## 1. Build ו-Node

| פריט | ממצא |
|------|------|
| `engines` (`web/package.json`) | `>=20.9.0 <26` |
| כשל מקומי Node **v26.7** | `/_global-error` + `useContext` כש-`NODE_ENV=development` בזמן `next build` |
| כשל **לא** מוסתר — אותה שגיאה מופיעה גם ב-Node 22 כש-NODE_ENV שגוי | |
| **Production Build PASS** | `npm run build:docker` → `node:22.13.1-bookworm-slim`, `NODE_ENV=production` לשלב build |
| Vercel `adwrks/adwrks` | Deployment **Ready** ל-commit `9c132b4` ([בדיקת PR](https://github.com/Adwrks365/adwrks/pull/74)) |
| סקריפט | `web/scripts/production-build-node20-docker.mjs` — volumes נפרדים ל-`node_modules`/`.next` (לא דורס Windows host) |

**הנחיה:** לפיתוח מקומי — `npm ci --include=dev` עם `NODE_ENV=development`; ל-build — `NODE_ENV=production` או `npm run build:docker`.

---

## 2. Layout / Admin מבודד

- `(agency-admin)/layout.tsx` — מסמך `<html>/<body>` ייעודי, `admin-console.css`, **ללא** `SiteHeader`/`SiteFooter`/`GoogleTags`/`Insytix`.
- האתר הציבורי נשאר תחת `[locale]/layout.tsx` עם html/body משלו — **אין** nested html בנתיבי locale.
- Middleware: `/admin` עדיין לפני `isRoutablePath` — Auth נאכף ב-API ו-`requireAgencySession`.

---

## 3. SQL — RLS ו-bidוד lanes (DB)

עדכון additive ב-`agency-admin-phase-b1.sql`:

- `agency_admin_data_lane()` — קורא `app_metadata.agency_data_lane` מ-JWT (`prod` / `preview`).
- כל מדיניות `agency_leads` / `agency_check_runs` — `data_lane = agency_admin_data_lane()`.
- `agency_profiles_no_self_update` — מניעת עדכון פרופיל עצמי (הרמת הרשאות).
- `agency_admin_login_prune` — ניקוי חלונות rate limit ישנים (service_role).
- Login route: `syncAgencyDataLaneAppMetadata` — סנכרון claim לפי `AGENCY_DATA_LANE` ב-env (service role).

**Rate limit:** כשל RPC / טבלה חסרים → **fail-closed** (503), לא fail-open.

### `test:agency-admin-pg` (Docker Postgres בלבד, פורט 5436)

```
AGENCY_ADMIN_PG_AUTO_DOCKER=1 npm run test:agency-admin-pg
→ AGENCY_ADMIN_PG_INTEGRATION_OK
```

| בדיקה | תוצאה |
|--------|--------|
| anon ללא SELECT על לידים | OK |
| authenticated ללא פרופיל | 0 שורות |
| manager קורא prod בלבד | OK |
| manager לא מעדכן סטטוס | OK |
| admin מעדכן ב-lane שלו | OK |
| JWT prod לא רואה שורות preview | OK |
| JWT preview לא רואה שורות prod | OK |
| admin לא מכניס ליד ל-lane אחר | OK |
| אין עדכון role לפרופיל אחר | OK |
| RPC `agency_admin_login_check` (service_role) | OK |

`npm run verify:agency-admin-sql` — קובץ read-only; הרצה על DB מבודד עם `VERIFY_DATABASE_URL`.

---

## 4. Unit tests

```
npx tsx --test src/lib/admin/*.test.ts  → 10/10 (כולל CSRF, מקורות, leads-query, bucket)
npm run audit:agency-admin-sql → OK
```

---

## 5. מיפוי טפסים → `AGENCY_LEADS_STORE`

**נשמרים דרך `/api/contact/` בלבד (שליחה מפורשת):**

| formId | מקור UI |
|--------|---------|
| `homepage-contact` | דף הבית |
| `contact-page` | צור קשר, עמודי תוכן, דפי מיקום |
| `article-sidebar` | מדדי מאמר |
| `contextual-popup` | פופאפים מותרים |
| `site-check` | בדיקת אתר / נראות (PageSpeed path בתוך כלי) |

**לא שומרים ליד:**

- סריקות `/api/lead-readiness/`, `/api/public-scan/*`, מחשבונים ללא `submitContactForm`, סריקות Wave 2 ללא טופס.

**מקור שיווקי:** UTM/gclid מ-`pageUrl` בלבד; אחרת «לא ידוע» — לא אימות Ads.

---

## 6. Resend / persistence

- `after(persistAgencyLeadIfEnabled)` ב-`contact/route.ts`.
- Idempotency + timeout — קיים ב-`leads-server.ts` (בדיקות יחידה למיפוי; אין שליחת Resend בבדיקות).

---

## 7. צילומי מסך Admin

- `migration-audit/site-check/screenshots-pr74/` — login (ללא Supabase מקומי).
- **מסכים מחוברים (Dashboard, לידים, Manager):** דורשים Supabase Auth מבודד + SQL + משתמשי QA — **לא בוצע בפרוד**; לא נוצר bypass.

---

## 8. רגרסיה ציבורית

| סדרה | סטטוס בסשן זה |
|------|----------------|
| `npm run build:docker` | **PASS** |
| PR68 / PR73 / PR76 / PR77 / Tags E2E / PG integrations | **לא הורצו end-to-end** מול Preview בתשלום — להשלים על Preview Ready עם `npm run start` + סקריפטי `scripts/qa-pr*.mjs` |

---

## 9. חסמים לפני אישור

- [ ] SQL ב-`zdtdypwndphsytdsckto` (בעלים)
- [ ] משתמשי QA + צילומי Admin מחוברים
- [ ] רגרסיה ציבורית מלאה על Preview
- [ ] `app_metadata.agency_data_lane` ב-bootstrap לכל מנהל

**לא מתבצע:** merge, prod env, `AGENCY_LEADS_STORE` בפרוד.