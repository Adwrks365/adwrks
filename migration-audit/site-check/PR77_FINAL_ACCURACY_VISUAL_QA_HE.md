# PR #77 — דיוק סופי ו-QA ויזואלי

**סטטוס:** מוכן לביקורת עיצוב סופית — **ללא merge**.  
**Branch:** `feat/public-tools-wave2-tags-leads`  
**Commit:** *(לאחר push)*

---

## 1. זיהוי אימייל (ADWRKS)

### שורש הבעיה
| בדיקה | ממצא |
|--------|------|
| HTML ראשוני | `info@adwrks.co.il` **לא** בטקסט גלוי של פוטר ב-SSR |
| JSON-LD | `"email":"info@adwrks.co.il"` ב-`<script type="application/ld+json">` |
| mailto | 4 קישורי `mailto:` ב-HTML |
| קישורי `<a>` | `resolveHttpUrl` מדלג על `mailto:` — לא נכנסו ל-`ParsedPage.links` |
| לוגיקה ישנה | `JSON.stringify(parsedPage)` לא הכיל אימייל → **0/8** |

### תיקון כללי (`contact-emails.ts`)
- **mailto** מ-`href`
- **טקסט גלוי** (אחרי הסרת `<script>` / `<style>`)
- **JSON-LD בלבד** (לא אימיילים מתוך JS רגיל / webpack)
- סינון false positives: `example.com`, `noreply`, דומיינים טכניים

### תוצאה לאחר תיקון (סריקה ישירה)
- **אימייל:** 8/8 · `info@adwrks.co.il` מזוהה  
- **ציון ADWRKS:** **100/100** (לא שינוי מלאכותי — נקודות אימייל לפי ממצא)

---

## 2. ציון מוכנות — משמעות

- כותרת UI: **«ציון מוכנות בסיסית לקבלת פניות»** / *Basic lead-readiness score*
- מד ציון ויזואלי (`ScanScoreMeter`) + **הסבר קבוע** שגם 100/100 אינו אימות טפסים, המרות או UX מלא
- נוסחת הניקוד **לא שונתה** מלבד זיהוי אימייל תקין

---

## 3. אבטחה ותקציב JavaScript (תגים)

| בקרה | יישום |
|------|--------|
| SSRF / DNS | `isPublicHostname` + `normalizePageSpeedTargetUrl` |
| Redirects | עד 3 קפיצות, **חייב להישאר ב-`allowedOrigin`** |
| Origin | רק סקריפטים מאותו מקור כמו הדף |
| גודל לקובץ | 220KB מקסימום |
| גודל מצטבר | 650KB מקסימום לקורפוס |
| בקשות | מקס. **7** (1 HTML + 6 JS), **סדרתי** (ללא מקביליות) |
| זמן | תקרת 18s לסריקה + timeout לכל JS |
| הרצה | אין eval / אין headless |
| חשיפה | מזהים/סטטוס בדוח — לא dump גולמי ללקוח |

**תקציב מוצהר:** `TAG_SCRIPT_SCAN` ב-`scan-budget.ts`

**זמן תגובה (adwrks.co.il, מדידה מקומית):**
| שלב | זמן משוער |
|-----|-----------|
| לפני באנדלים (HTML בלבד, תוצאה שגויה) | ~0.3–0.8s |
| אחרי באנדלים (6 קבצים, ~445KB) | **~1040ms** |

---

## 4. Cache versioning

מפתח cache כולל `publicScanEngineRevision(toolId)`:
- `wave2-tags-js-v2` (תגים + JS)
- `wave2-lead-email-v2` (מוכנות + אימייל)

אין שינוי SQL / אין מחיקה גורפת — רשומות ישנות יפקעו ב-TTL 60 דקות.

---

## 5. QA

| בדיקה | תוצאה |
|--------|--------|
| `npm run typecheck` | ✓ |
| Unit tests (contact-emails, detect, score, catalog, cache-key) | ✓ 14+ |
| `npm run build` | ✓ |
| EN multilingual SEO (prebuild) | ✓ |
| `qa-wave2-fixtures.mjs` | ✓ |
| `qa-wave2-security.mjs` | ✓ |
| `qa-wave2-scan-api.mjs` | ✓ |
| `qa-pr73-public-tools.mjs` (SEO כלים) | ✓ 20 |
| `qa-wave2-distributed-quota.mjs` | ✓ (memory) |
| `qa-google-tags-e2e.mjs` | ✗ timeout `gtag-js` על localhost (דורש `VERCEL_ENV=production` לטעינה דחויה) |
| `qa-pr68-site-check-smoke.mjs` | ✗ timeout API על localhost |
| `qa-pr73-console.mjs` | ✗ שגיאות 500 על שרת 3470 (סביבה מקומית ישנה / לא מעודכנת) |
| `qa-wave2-visual.mjs` | ✗ localhost ללא `.pro-scan-*` — **להריץ על Vercel Preview אחרי deploy** |

### GA4 / Google Ads (ADWRKS)
- GA4: חלקי · `G-T4TE22LLC1`
- Google Ads: חלקי · `AW-11221673873`

### ציונים מעודכנים
| אתר | ציון | הערה |
|-----|------|------|
| adwrks.co.il | 100 | אימייל מ-JSON-LD |
| sov-spa.co.il | 100 | ללא שינוי לוגיקה |
| express-hovalot.co.il | 92 | אימייל חסר בדפים שנסרקו |

---

## 6. חסמים שנותרו

- צילומי מסך HE/EN × 5 רוחבים — **ממתין Preview Ready** + הרצת `qa-wave2-visual.mjs` מול URL מעודכן
- Google Tags E2E / PR68 smoke מלאים — על Preview/Production עם env נכון
- אימייל **רק ב-JSON-LD** מזוהה כערוץ — לא מבטיח קישור לחיץ בפוטר אם הפוטר נטען רק ב-CSR ללא LD+JSON

---

**לא בוצע merge — אישור עיצוב סופי נדרש.**