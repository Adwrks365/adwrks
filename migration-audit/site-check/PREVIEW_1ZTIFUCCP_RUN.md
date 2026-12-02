# Preview `adwrks-1ztifuccp-adwrks.vercel.app` — ניסיון קבלה

**תאריך:** 2026-12-02  
**חסימה:** Vercel Deployment Protection (SSO) — `POST /api/site-check/` → **401** ללא כניסה ל-Vercel.

## הרצה מחוברת (מומלץ)

1. פתח בדפדפן (מחובר ל-Vercel):  
   `https://adwrks-1ztifuccp-adwrks.vercel.app/בדיקת-אתר/`
2. הזן `menofeyhasdai.co.il`, המתן לדוח מלא (גוגל + OpenAI).
3. מכסה: בדוק שורה «בדיקות בתשלום היום»; דוח שני באותו יום → הודעת מכסה, **ללא** קריאות DataForSEO/OpenAI.
4. ליד בדיקה → אמת מייל + `lead_submit` פעם אחת ב-GA4 DebugView.

## אוטומציה עם Bypass

אם ב-Vercel הוגדר `VERCEL_AUTOMATION_BYPASS_SECRET`:

```powershell
$env:PREVIEW_BASE='https://adwrks-1ztifuccp-adwrks.vercel.app'
$env:VERCEL_AUTOMATION_BYPASS_SECRET='<secret>'
node scripts/qa-preview-visibility-live.mjs
node scripts/qa-preview-browser-e2e.mjs
```

## מכסה (לוגיקה בקוד PR #30)

- לפני `runBusinessVisibilitySuite`: `readVisibilityUsage` → אם `remaining <= 0` → **429** `daily_limit`.
- אחרת `consumeVisibilityReport()` → אם נכשל (אין secret / cookie) → **503** `quota_cookie_unavailable` — **בלי** ספקים בתשלום.
- אחרת ספקים רצים.

**מיזוג / קמפיין בפרוד:** לא בוצע — ממתין לאישור.