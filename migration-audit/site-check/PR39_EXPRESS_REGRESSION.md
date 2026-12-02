# PR — Express visibility regression (production screenshots)

## תרחיש דמה מקומי

```powershell
cd web
$env:BUSINESS_VISIBILITY_DEMO_SCENARIO='express_regression'
$env:SITE_CHECK_DEMO_SCENARIO='express_hovalot'
$env:SEARCH_VISIBILITY_DEMO_SCENARIO='express_regression'
$env:BUSINESS_VISIBILITY_AI_PROVIDER='mock'
$env:SEARCH_VISIBILITY_PROVIDER='mock'
npx next dev -p 3055
```

```powershell
node scripts/qa-visibility-express-regression.mjs
```

ביטויי מעקב בדוח: `שירותי הובלה בירושלים`, `חברת הובלות בירושלים`.

## השוואה ל־DataForSEO (פער פתוח)

אין `task_id` או תשובת ספק שמורה בקוד לביטויים הללו מהרצות Production קודמות — לא בוצעה השוואת organic חיה ב-PR זה. הרגרסיה נסמכת על mock `express_regression` (עומק 19, ללא נוכחות אורגנית) ובדיקות יחידה.

## צילומים

- `migration-audit/site-check/PR39_express_regression_report_he_mobile.png`
- `migration-audit/site-check/PR39_express_regression_google_he_mobile.png`
- `migration-audit/site-check/PR39_express_regression_ai_he_mobile.png`
- `migration-audit/site-check/PR39_QA_REPORT.json`