# PR #74 — Final Admin Visual Polish

Baseline: `fbc40c8`

## תיקוני CSS עיקריים

- `box-sizing: border-box` על מעטפת Admin + Login
- Login: `overflow: hidden` על הכרטיס, `min-width: 0` על form/fields/wrap, גובה שדות אחיד `--admin-control-h` (3rem)
- שדה סיסמה: padding לטובת אייקון העין ב-RTL (`padding-inline-end`), כפתור עין בגודל קבוע 2.25rem
- רקע מערכת: `#f4f6f9` אחיד (ללא גרדיאנט ב-shell); גרדיאנט נשאר במסך התחברות
- Topbar: גובה `--admin-topbar-h`, `scroll-margin-top` לכותרות עמוד
- KPI: כרטיסים עם אייקון, צבעי הדגשה, מספרים גדולים יותר
- Dashboard: toolbar תאריכים עם presets, מגמה ברוחב מלא, empty states בתוך כרטיסי גרף
- Sidebar: מפריד + logout עם אייקון

## Login UX

- הוסר הסבר session cookie
- «זכור אותי» נשאר (ללא שינוי לוגיקה)
- placeholders, alerts עם אייקון, לוגו מוקטן מתון

## SQL מוצע (לא הורץ)

| קובץ | מטרה |
|------|------|
| `web/supabase/agency-admin-qa-preview-leads-seed.sql` | 20 לידים פיקטיביים, `data_lane=preview`, `idempotency_key` `qa-pr74-preview-*` |
| `web/supabase/agency-admin-qa-preview-leads-cleanup.sql` | מחיקה לפי אותו prefix בלבד |

## QA

- `npm run typecheck` — עבר
- `node scripts/qa-pr74-admin-visual-polish.mjs` — **עבר** (6 רוחבים, `loginFieldContained: true`)
- צילומים: `migration-audit/site-check/pr74-admin-visual-polish/login-*.png`

## לא השתנה

Schema, RLS, Auth, Supabase config, Production, merge, הכנסת נתוני QA למסד