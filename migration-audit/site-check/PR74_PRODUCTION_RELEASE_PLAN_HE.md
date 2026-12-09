# תוכנית Production Release — מערכת ניהול Phase B1

**לא לבצע ללא אישור בעלים. אין merge אוטומטי.**

## 1. משתני סביבה (Vercel — פרויקט `adwrks`, `prj_Dire1pDrvlntJZUJ2mSko54FxnYY`)

| משתנה | Production |
|--------|------------|
| `AGENCY_DATA_LANE` | `prod` |
| `AGENCY_LEADS_STORE` | `supabase` **רק אחרי אישור קליטת לידים** |
| `SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` | קיים — `zdtdypwndphsytdsckto` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | קיים (anon) |
| `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SECRET_KEY` | קיים (שרת בלבד) |
| `AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS` | `https://adwrks.co.il,https://www.adwrks.co.il` (אם נדרש מעבר ל-SITE) |
| `AGENCY_ADMIN_PASSWORD_RECOVERY` | `1` |
| `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD` | `1` **רק אחרי אישור תבנית מייל + Redirect URLs** |
| Resend / contact | **ללא שינוי** — אותם מפתחות לטפסים ציבוריים |

## 2. משתמש מנהל Production (ידני)

1. ב-Supabase Auth — **יצירת משתמש חדש** (לא להמיר QA preview ל-prod).
2. `agency_admin_profiles`: `role=admin`, `is_active=true`, `env_lane=prod`.
3. התחברות ל-`https://adwrks.co.il/admin/` — לא להשתמש בפרופיל preview.

## 3. שחזור סיסמה

ראה `PR74_PASSWORD_RECOVERY_RUNBOOK_HE.md` — Redirect URLs + תבנית מייל לפני `AGENCY_ADMIN_PASSWORD_RECOVERY_PROD=1`.

## 4. בדיקות לאחר פרסום (רשימה)

- Login / logout / שינוי סיסמה בחשבון
- קליטת ליד אמיתי אחד (מבוקר) מטופס צור קשר
- Manager (אם קיים prod) — read-only
- CSRF על PATCH לידים מ-`https://adwrks.co.il`
- `X-Robots-Tag` על `/admin/`

## 5. נוהל השבתה

1. `AGENCY_LEADS_STORE` — להסיר או לכבות (אופציונלי) כדי לעצור CRM בלי למנוע מיילים.
2. השבתת משתמשים ב-`agency_admin_profiles.is_active=false`.
3. Rollback Vercel deployment לגרסה קודמת (לפני `/admin` אם נדרש).

## 6. Rollback

- Vercel: Promote deployment קודם של `main` **רק** באישור.
- SQL Phase B1 כבר מותקן — **אין** להריץ שוב `agency-admin-phase-b1.sql`.
- נתוני preview לא מועברים ל-prod.

## 7. GO / NO-GO

**NO-GO** עד: אישור Remember me (בעלים), אישור הפעלת CRM בפרוד, הפעלת recovery בפרוד, בדיקות ידניות CRM, יצירת מנהל prod נפרד.