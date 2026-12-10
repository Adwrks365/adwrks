# PR #74 — Login UX, Dashboard polish & Owner Recovery UAT

**Branch:** `feat/phase-b1-admin-foundation`  
**Baseline:** `ea0a985` · **קומיט מסירה:** `fd111ac`  
**PR:** [#74](https://github.com/Adwrks365/adwrks/pull/74)

---

## Owner UAT — Password Recovery (Preview)

**תאריך:** 2025-12-10 · **סטטוס:** **OWNER UAT PASS**

אומת בפועל על ידי בעל האתר (לאחר התקנת `agency_admin_recovery_eligible_by_email` ב-Supabase Preview):

| שלב | תוצאה |
|-----|--------|
| קבלת מייל שחזור (Resend) | PASS |
| תבנית מייל בעברית | PASS |
| פתיחת קישור שחזור | PASS |
| שינוי סיסמה | PASS |
| התחברות עם סיסמה חדשה | PASS |
| כניסה לדשבורד Preview | PASS |
| התנתקות | PASS |

**מגבלה:** לא בוצעו שינויים נוספים במנגנון שחזור סיסמה בסבב זה.

---

## שינויי קוד בסבב זה

### 1. זכור אותי — אימייל מקומי (נפרד מ-Session)

| נושא | מימוש |
|------|--------|
| Session 30 יום | ללא שינוי — `auth-cookie-policy` + `adwrks_admin_remember` |
| אימייל אחרי Logout | `localStorage`: `adwrks_admin_login_email` + `adwrks_admin_login_remember` |
| ביטול זכירה | התחברות מוצלחת בלי סימון → מחיקת מפתחות |
| Logout | `signOut` + מחיקת marker session; **לא** מוחק אימייל שמור |
| סיסמה | **לא** נשמרת באפליקציה; `autocomplete` username / current-password |

### 2. תצוגה — הסרת «שעון ישראל»

- כותרת סקירה כללית (subtitle)
- `formatIsraelYmdRangeLabel` (טווח פעיל + תיאור גרף)
- חישובים נשארים `Asia/Jerusalem`

### 3. גרף מגמה — תוויות ציר X

- `pickTrendChartXLabelIndices` — מרווח מינימלי בין תוויות (כולל 30 ימים)

---

## בדיקות אוטומטיות (סוכן)

| בדיקה | סטטוס |
|--------|--------|
| `npm run typecheck` | PASS |
| `admin-login-remember.test` | PASS |
| `admin-trend-chart-labels.test` | PASS |
| CSRF + cookie policy + profile-env-lane (11) | PASS |
| `recovery-eligibility-rpc-pg.integration` | PASS |
| Production build (Docker Node 22) | **PASS** (`PRODUCTION_BUILD_DOCKER_OK`) |

## בדיקות דפדפן — לא בוצעו בסוכן

| בדיקה | סטטוס |
|--------|--------|
| זכירת אימייל אחרי Logout | **NOT RUN** (נדרש Preview ידני) |
| מחיקת אימייל כשלא מסומן | **NOT RUN** |
| Chrome Password Manager / מילוי אחרי Logout | **NOT RUN** |
| Remember me אחרי סגירת דפדפן (session) | **NOT RUN** |
| Login / Logout session | **NOT RUN** |
| Password Recovery regression חי | **OWNER PASS** (למעלה) |
| גרף 7d/30d / Mobile | **NOT RUN** |

---

## הגבלות שנשמרו

ללא שינוי Supabase Auth / RPC / SQL / RLS / SMTP / Resend / Production env / אתר ציבורי / merge / Phase B2.