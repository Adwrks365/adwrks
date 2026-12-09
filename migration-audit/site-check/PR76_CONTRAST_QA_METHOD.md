# PR #76 — שיטת בדיקת ניגודיות (WCAG AA)

סקריפט: `web/scripts/qa-pr76-visual-full.mjs`  
הפעלה: `QA_BASE_URL=http://127.0.0.1:3458 node scripts/qa-pr76-visual-full.mjs`

## עקרונות

1. **מדידה בדפדפן**, לא לפי שמות משתני CSS — `getComputedStyle` + המרת צבע ל־RGB באמצעות canvas 1×1.
2. **טופס (תוויות ושדות):** יחס ניגודיות בין צבע טקסט לרקע `.pro-calc-form-panel` (מטרה ≥ **4.5:1** לטקסט רגיל).
3. **פאנל תוצאות כהה:** טקסט KPI לבן נמדד מול בסיס הפאנל **`#0f2744`** (גרדיאנט כהה), כי רכיבי `.pro-calc-kpi-hero` משתמשים ברקע שקוף שאינו ניתן לשקלול נאיבי ב־`backgroundColor` בלבד.
4. **גלילה אופקית:** נבדקת רק בתוך `.tool-page--pro-calculator`, לא ברמת `documentElement` (מונע false positive מבאנר עוגיות גלובלי).
5. **RTL/LTR:** `dir` על `.tool-page--pro-calculator`.
6. **מקלדת:** ב־1280px — Tab אחד; נדרש `outline` או `boxShadow` על האלמנט במיקוד.

## תוצרים

- דוח JSON: `migration-audit/site-check/pr76-screenshots/qa-pr76-visual-report.json` (מקומי / CI artifact — לא ב־Git).
- צילומי מסך: אותה תיקייה (`*-empty.png`, `*-filled.png`).

## ייחוסי מטריצה

| רוחבים | 1440, 1280, 1024, 768, 390 |
| כלים | website-cost, roas, cpl, budget |
| שפות | HE + EN |