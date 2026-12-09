# PR #74 — CRM Data Visualization & Functional UAT

## הסבר 19/20 בטווח «30 ימים»

Preset **30 ימים** = **30 ימי לוח שנה כוללים** (היום + 29 ימים אחורה), מסונן לפי **שעון ישראל** (תחילת/סוף יום).

ליד QA **יואב נח** (`qa-pr74-preview-017`, `won`) נוצר ב-seed עם `now() - interval '30 days'` — לרוב **מחוץ** לחלון 30 ימי הלוח (יום 31), ולכן:

- רשימת לידים (ללא סינון תאריך): **20**
- דשבורד 30 ימים: **19** סה״כ, **2** `won` (במקום 3 בסך הכל)

זה **התנהגות נכונה לטווח**, לא «תיקון ל-20». בטווח **מותאם** שמכיל 30+ ימים אחורה — אמור להופיע 20 ו-3 `won`.

תיקון טכני נוסף: סינון תאריכים עבר מ-UTC גס (`T23:59:59.999Z`) לגבולות **Asia/Jerusalem**.

## אימות QA read-only

הרץ ב-Supabase SQL Editor (או `node scripts/verify-qa-preview-leads-readonly.mjs` עם `VERIFY_DATABASE_URL`):

`web/supabase/agency-admin-qa-preview-leads-verify.sql`

צפוי: `qa_preview_count=20`, `qa_outside_preview=0`, ללא כפילויות `idempotency_key`.

## UAT פונקציונלי (Preview, אחרי deploy)

ראה צ'קליסט ב-PR74_CRM_PREVIEW_UAT_DATA_HE.md + סעיפי regression למטה במסירת הסוכן.