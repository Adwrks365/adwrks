# תשתית `pro-calc` — שימוש חוזר (Wave 1 ואילך)

## קבצים

| קובץ | תפקיד |
|------|--------|
| `web/src/components/calculators/pro/ProCalculatorShell.tsx` | פריסה: טופס + `aside` תוצאות, `dir` לפי locale, אזורי `beforeForm` / `footer` |
| `web/src/components/calculators/pro/ProCalculatorUi.tsx` | שדות (`ProField`, `ProNumberInput`), KPI, ברים, הערות, מצב ריק |
| `web/src/styles/pro-calculator.css` | מעוצב תחת `.tool-page--pro-calculator` בלבד |
| `web/src/components/calculators/pro/WebsiteCostProCalculator.tsx` | דוגמה לכלי עם בחירת סוג אתר + `getPricingCalculatorData` |

## כלים שכבר משתמשים (PR #76)

- `WebsiteCostProCalculator`
- `RoasCalculator`, `CplCalculator`, `AdBudgetCalculator` — לוגיקה ב־`ad-metrics.ts`, UI ב־pro-calc

## מחשבון ROI (לא הוחלף)

דף `/כלי-בדיקה/מחשבון-roi/` נשאר על `rcalc` / `RoiCalculatorToolPage`.  
**מסלול מומלץ ליישור עתידי (באישור נפרד):**

1. להשאיר את `calculateRoi` ואת שכבת הנתונים כפי שהן.
2. להחליף רק את שכבת התצוגה ב־`ProCalculatorShell` + רכיבי `ProCalculatorUi`.
3. לא לייבא עיצוב `rcalc` לדפי Wave 1; לא להפוך את pro-calc לגלובלי.

## מחשבון חדש

1. הוסף `id` ב־`catalog.ts` + נתיבים ב־`paths.ts`.
2. צור רכיב client עם `ProCalculatorShell` ומילוי `form` / `results`.
3. עטוף בעמוד כלי ב־`MarketingCalculatorToolPage` (או דפוס קיים ב־`registry.ts`).
4. ודא `tool-page--pro-calculator` בעמוד וב־import ל־`pro-calculator.css`.