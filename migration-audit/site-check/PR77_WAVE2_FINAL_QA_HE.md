# PR #77 — Wave 2: QA סופי, אבטחה ומסירה

**PR:** https://github.com/Adwrks365/adwrks/pull/77  
**ענף:** `feat/public-tools-wave2-tags-leads`  
**Baseline:** `3c4fc3e`  
**סטטוס:** ממתין לאישור בעלים — **לא ממוזג**

## Commit

_(מתעדכן לאחר push סופי)_

## Preview

https://adwrks-git-feat-public-tools-wave2-tags-leads-adwrks.vercel.app  
(Deployment Protection פעיל — אימות מקומי `npm run build` + `PORT=3470 npm run start`)

---

## 1. אבטחה — שינויים והוכחות

| דרישה | יישום |
|--------|--------|
| SSRF / IP פרטי / metadata | `normalizePageSpeedTargetUrl` + `isPublicHostname` (DNS) בכל hop ב-`fetchPublicHtml` |
| localhost בפרודקשן | **`isAllowedFixtureTargetUrl`**: loopback רק כש-`!process.env.VERCEL` (שרת מקומי). ב-Vercel — גם `/site-check-sample/` על 127.0.0.1 **נדחה** |
| IPv6 פרטי | חסימה ב-validate + `isPublicHostname` |
| Redirect | `redirect: manual`, עד 3 hops, re-validate כל URL |
| גודל / timeout | 800KB, 10s fetch (+ retries מוגבלים) |
| XSS / דליפת סקריפטים | ראיות ≤80 תווים, ללא HTML גולמי בממשק; JSON דרך React text nodes |
| סריקות מקבילות | `runScanDeduped` — מפתח cache אחד = promise משותף; מכסת מבקר נצרכת פעם אחת |
| Kill switch | `PUBLIC_WAVE2_SCAN_DISABLED=1` → 503 |

**בדיקות:** `node scripts/qa-wave2-security.mjs` + `src/lib/pagespeed/validate-url.test.ts` (כולל `VERCEL=1` + loopback fixture → null).

---

## 2. מכסות ו-Cache — מציאות serverless

| מנגנון | אחסון | בין instances? | הערות |
|--------|--------|----------------|--------|
| מכסה יומית מבקר (10/כלי) | עוגיה חתומה HMAC + **IP bucket ב-Vercel preview/production** | IP: לא (זיכרון תהליך). עוגיה: לדפדפן | מחיקת cookie **לא** עוקפת IP בפרוד/פריוויו |
| Cache 10 דק׳ | `Map` ב-`scan-cache.ts` | **לא** | חיסכון fetch בתוך instance; לא מקומי גלובלי |
| מכסה גלובלית per-instance | `globalDailyPerInstance: 240` / כלי / יום | **לא** | מסומן במפורש `per_instance` — לא מוצג כגלובלי |
| GET `/api/*` | רק `remaining` / `limit` | — | `scans: "POST only"` |

**אין** SQL חדש. תקציב נראות PR #71 — ללא שינוי בקוד (אומת `visibility-budget-pg.integration.mjs`).

---

## 3. Fixtures

נתיב דינמי: `/site-check-sample/wave2/[slug]/`  
HTML: `ga4-only`, `gtm-only`, `consent-blocking`, `http-403`, `http-429`, `redirect-metadata`, `lead-*`, וכו׳.

`node scripts/qa-wave2-fixtures.mjs` → **WAVE2_FIXTURE_MATRIX_OK**

---

## 4. אתרים אמיתיים (מוגבל, ללא API בתשלום)

הרצה: `node scripts/qa-wave2-real-sites.mjs` (מקומי).  
**הערה:** לאחר ריצות QA מרובות מכסת 10/יום נוצלה — אתרים 2–3 עלולים להחזיר `daily_limit` בלי דוח.

### adwrks.co.il (דוגמה מריצה מוצלחת)

- **תגים:** consent_cmp (detected), Insytix (detected) — לא GA4 גלוי ב-HTML סטטי.
- **פניות:** סוג `service`, ערוצים tel/WhatsApp/form/contact/CTA, ציון 92, ~260–330ms.

### express-hovalot.co.il (דוגמה מריצה מוצלחת מוקדמת)

- תגים: consent partial, Insytix detected.
- פניות: service, ציון 92, ערוצים מלאים.

חסימות / timeout / 403 — מוחזרות כ-`ok: false` עם `reason` — **בלי** קנס UI שלילי על בדיקות שלא בוצעו.

---

## 5. QA אוטומטי (מקומי, build עדכני, פורט 3470)

| סקריפט | תוצאה |
|--------|--------|
| Unit (11) incl. validate-url | PASS |
| typecheck + build | PASS |
| qa-pr73-public-tools (20) | PR73_TOOLS_SEO_OK |
| qa-pr73-hub-filter | 9 live OK |
| qa-pr68-site-check-smoke | OK |
| qa-pr73-console | CONSOLE_OK |
| qa-google-tags-e2e | OK (json סוף) |
| qa-google-tags-runtime | (ראה לוג הרצה) |
| qa-wave2-scan-api | WAVE2_SCAN_API_OK |
| qa-wave2-security | WAVE2_SECURITY_OK |
| qa-wave2-fixtures | WAVE2_FIXTURE_MATRIX_OK |
| qa-wave2-visual (25 shots) | WAVE2_VISUAL_OK |
| test:visibility-pg | VISIBILITY_PG_INTEGRATION_OK |

צילומים: `migration-audit/site-check/wave2-screenshots/` (לפני/אחרי, רוחבים 1440–390).

---

## 6. המלצה למיזוג

**מומלץ לאשר merge לאחר:**

1. סקירה ידנית של צילומים ודוחות אתרים אמיתיים.
2. אישור שהגבלת loopback ב-Vercel מקובלת (fixtures בפריוויו דרך `https://<preview>/site-check-sample/...` בלבד).
3. הבנה שמכסות גלובליות הן per-instance — לשדרוג עתידי נדרש KV/Redis (מחוץ ל-Wave 2).

**לא בוצע merge לפרודקשן.**