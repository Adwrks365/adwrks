# PR #74 — CRM Preview UAT Data

Supabase project: `zdtdypwndphsytdsckto`  
Seed baseline commit: `fc07f01` (see GitHub links below for cleanup/verify revisions if newer)

## אימות seed (fc07f01)

| בדיקה | תוצאה |
|--------|--------|
| 20 שורות | כן |
| `data_lane = 'preview'` בלבד | כן (כל השורות) |
| `[QA]` ב-`full_name` | כן |
| `lead_id` קבועים + `idempotency_key` ייחודי `qa-pr74-preview-001`…`020` | כן |
| אימיילים `*@example.invalid`, טלפונים `+9725000000XX` | כן |
| טווח תאריכים | 30 יום אחורה עד 3 שעות אחורה; מספר רשומות ב-7 ימים אחרונים |
| סטטוסים (6) | new, in_progress, contacted, proposal_sent, won, not_relevant |
| מקורות | website, landing, form, chat, referral + `marketing_source` מגוון |
| שירותים | seo, google-ads, website-building, social-media-management, hosting-plans |
| מיילים / המרות | לא — INSERT לטבלה בלבד, אין triggers על `agency_leads` |
| הרצה חוזרת | `ON CONFLICT (idempotency_key) DO UPDATE` — ללא כפילויות |

## התקנה ידנית (בעלים)

1. פתח [Supabase Dashboard](https://supabase.com/dashboard/project/zdtdypwndphsytdsckto/sql/new) → SQL Editor.
2. ודא ש-**Phase B1** כבר הוחל (`agency_leads` קיימת).
3. העתק והרץ את **seed** מהקישור למטה (Run).
4. הרץ **verify** — צפוי `qa_preview_count = 20`, `qa_outside_preview = 0`.
5. התחבר ל-Preview (`AGENCY_DATA_LANE=preview`) ובצע UAT לפי הרשימה למטה.
6. לניקוי — הרץ **cleanup** (מוחק רק 20 ה-`lead_id` הקבועים ב-lane preview).

**Production:** אל תריץ seed בפרוד; הקונסול בפרוד לא אמור להציג לידים אלו (RLS + `data_lane` + `AGENCY_DATA_LANE`).

## UAT — אחרי seed (Preview, נתונים אמיתיים)

בצע **סדרתית** (לא במקביל). סמן V / X.

### דשבורד `/admin/`

- [ ] KPI: סך / חדשות / בטיפול / נסגרו — ערכים > 0 ובהתאם לסטטוסים
- [ ] ברירת מחדל **30 ימים** — מגמה וגרפים מאוכלסים
- [ ] Preset **7 ימים** — מספרים יורדים, עדיין נתונים
- [ ] Preset **היום** — לפחות לידים מהשעות האחרונות (007, 012)
- [ ] התפלגות סטטוסים ומקורות — תואם DB
- [ ] טבלת אחרונות + קישור לכל הפניות
- [ ] Desktop 1440 + Mobile 390 — בלי overflow, כותרת שלמה

### לידים `/admin/leads/`

- [ ] רשימה מציגה 20 (או pagination אם page size < 20)
- [ ] חיפוש לפי `[QA]` / שם פיקטיבי
- [ ] סינון סטטוס `new` — רק חדשות
- [ ] סינון מקור שיווקי / תאריכים — תוצאות עקביות
- [ ] מונה תוצאות + איפוס סינון
- [ ] Pagination — מעבר עמוד אם רלוונטי

### פרטי פנייה `/admin/leads/{lead_id}/`

- [ ] פתיחת ליד QA (למשל `…000001`) — שדות מלאים, `[QA]` בשם
- [ ] **Admin:** שינוי סטטוס → נשמר ומופיע ברשימה
- [ ] **Admin:** הערות פנימיות (`notes`) → נשמר
- [ ] **Manager:** צפייה בפרטים — **אין** שינוי סטטוס (403 / חסימת UI)

### בידוד וסביבה

- [ ] תג **Preview** ב-header
- [ ] אין לידי QA כשמדלגים לסביבה/חשבון prod lane (אם נבדק)
- [ ] `data_lane=prod` במסד — ספירת QA verify = 0 שורות prod עם מפתח QA

### Console

- [ ] אין שגיאות אדומות בזמן ניווט דשבורד + לידים