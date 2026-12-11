# Phase B3-1.1 — קשיחות תקציב ספק והכנה להפעלה מבוקרת

**Baseline:** `e083a881` (B3-1 בפרודקשן)  
**סטטוס:** מוכן לפרסום — **ללא** הפעלת ספק/תשלום במסגרת המשימה

---

## 1. בדיקת יתרת ספק

- ממוחזר `GET /v3/appendix/user_data` דרך `fetchDataForSeoAccountBalance` (אין קריאת SERP בתשלום).
- לפני מודול בתשלום: `professionalProviderPreflight` בודק:
  - יתרה זמינה;
  - מעל יתרת ביטחון ($1 — `VISIBILITY_PROVIDER_BALANCE_RESERVE_USD`);
  - מספיק לעלות מרבית + שמירת ביטחון אחרי הריצה;
  - התראת יתרה נמוכה ($5 — `VISIBILITY_PROVIDER_LOW_BALANCE_ALERT_USD`).
- **Preflight אינו מחליף reservation** — רק שער לפני HTTP לספק.

---

## 2. Cache מקצועי Google Visibility

- מפתח נפרד (`professionalGoogleVisibilitySerpCacheKey`) — lane `professional`, גרסת מנוע `gv-organic-live-1`, פרמטרי SERP מלאים + `AGENCY_DATA_LANE`.
- TTL: `PROFESSIONAL_AUDIT_SERP_CACHE_TTL_HOURS` (ברירת מחדל **6**).
- שימוש חוזר בטבלאות `visibility_result_cache` / `visibility_inflight_requests` (אין SQL חדש).
- Cache hit → `dataSourceLabel: cached`, `costUsdActual` ללא חיוב ספק נוסף למשימה.
- `forceRefresh` בממשק → דילוג על מטמון (רענון מפורש).
- Stampede: `visibility_acquire_api_slot` + `visibility_release_inflight`.

---

## 3. הפעלה לפי מודול

| משתנה | תפקיד |
|--------|--------|
| `PROFESSIONAL_AUDIT_ALLOW_PAID=1` | מתג ראשי |
| `PROFESSIONAL_AUDIT_MODULE_GOOGLE_VISIBILITY_PAID=1` | מאשר רק Google Visibility |
| `PROFESSIONAL_AUDIT_MODULE_AI_VISIBILITY_PAID=1` | עתידי — ברירת מחדל כבוי |

---

## 4. מגבלת בדיקה ראשונה (אופציונלי)

`PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIRST_RUN_GUARD=1` → שרת מאכיף:

- ביטוי אחד;
- עומק ≤ 20;
- מכשיר אחד;
- IL + he.

---

## 5. תקציב מקצועי (מוצע — לא מופעל בפרודקשן)

| מגבלה | ברירת מחדל בקוד | משתני env |
|--------|-----------------|-----------|
| יומי | $5 | `PROFESSIONAL_AUDIT_DAILY_BUDGET_USD` / `_MICROS` |
| חודשי | $50 | `PROFESSIONAL_AUDIT_MONTHLY_BUDGET_USD` / `_MICROS` |
| לבדיקה | $0.50 | `PROFESSIONAL_AUDIT_PER_RUN_BUDGET_USD` / `_MICROS` |
| Store | supabase | `PROFESSIONAL_AUDIT_BUDGET_STORE=supabase` |
| אכיפה | כבוי | `PROFESSIONAL_AUDIT_BUDGET_ENFORCE=1` |

ריזרב בריצה: `totalUsdMax` (ללא שינוי מ-B3-1).

---

## 6. SQL

**לא נדרש SQL חדש** — Cache ו-ledger קיימים ב-`visibility-budget.sql`.

---

## 7. עלות בדיקה ראשונה מוצעת (1 ביטוי, עומק 20, mobile, async AI)

- Typical: **~$0.0055**
- Max (ריזרב): **~$0.0075** (עם poisoned) או **~$0.0055** (בלי poisoned)

---

## 8. הוראות הפעלה מבוקרת לבעל האתר (לאחר אישור)

1. טעינת DataForSEO (ידנית, מינימום $50).
2. ב-Vercel Production (פרויקט `adwrks/adwrks` בלבד):
   - `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD`
   - `PROFESSIONAL_AUDIT_BUDGET_STORE=supabase`
   - `PROFESSIONAL_AUDIT_BUDGET_ENFORCE=1`
   - `PROFESSIONAL_AUDIT_ALLOW_PAID=1`
   - `PROFESSIONAL_AUDIT_MODULE_GOOGLE_VISIBILITY_PAID=1`
   - `PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIRST_RUN_GUARD=1` (מומלץ לבדיקה ראשונה)
3. בדיקה מקצועית: **מודול Google Visibility בלבד**, 1 ביטוי, עומק 20, mobile, IL/he, **ללא** רענון מטמון.
4. אשר עלות מרבית בממשק → הרץ → בדוק settlement מול `costUsdActual` ויתרת ספק.
5. לאחר אימות: כבה/הרחב `FIRST_RUN_GUARD` לפי צורך.

---

## 9. חסמים שנותרו

- תקציב מקצועי $5/$50/$0.50 — לא מאושר עסקית.
- `ai_visibility` ומודולי B3-2+ — חסומים.
- אין טעינה אוטומטית לספק.