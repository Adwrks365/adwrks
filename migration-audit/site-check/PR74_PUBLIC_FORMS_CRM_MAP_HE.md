# PR #74 — מיפוי טופסי פנייה → מייל / CRM

כל הטפסים ששולחים **פרטי פנייה** (שם + טלפון + הסכמה לפרטיות, לפי דרישות הטופס) עוברים דרך **`POST /api/contact/`** ומפעילים **`after(persistAgencyLeadIfEnabled)`** כש-`AGENCY_LEADS_STORE=supabase`.

| שם הטופס | נתיב לדוגמה | API | מייל (Resend) | CRM (`agency_leads`) | `form_id` / `tool_id` | סטטוס |
|-----------|-------------|-----|---------------|----------------------|------------------------|--------|
| דף הבית | `/` | `/api/contact/` | כן | כן (אם store פעיל) | `homepage-contact` / מ-pagePath | מחובר |
| צור קשר | `/contact-us/`, `/contact/` | `/api/contact/` | כן | כן | `contact-page` | מחובר |
| שירותים / תוכן / מיקומים | `/seo/`, דפי תוכן, פיילוט מיקומים | `/api/contact/` | כן | כן | `contact-page` | מחובר |
| מאמר — צדדי | `/blog/...` | `/api/contact/` | כן | כן | `article-sidebar` | מחובר |
| פופאפ ייעוץ | גלובלי (הקשר מותר) | `/api/contact/` | כן | כן | `contextual-popup` | מחובר |
| בדיקת אתר ונראות | `/בדיקת-אתר/`, `/en/website-check/`, `?focus=seo` | `/api/contact/` | כן | כן | `site-check` / `visibility_check` | מחובר |
| דוח במייל (נראות) | בתוך כלי בדיקת נראות | `/api/visibility-report-email/` | כן (דוח) | **כן** — ליד אימייל בלבד (`phone=""`, `form_id=visibility-report-email`, `visibility_check_id`) | `visibility-report-email` / `visibility_check` | מחובר (ללא SQL; `phone NOT NULL` מקבל מחרוזת ריקה) |
| PageSpeed | `/כלים/.../בדיקת-מהירות-אתר/` | — | לא | לא | — | סריקה בלבד; CTA לצור קשר |
| תגי מדידה | `/כלים/.../תגי-מדידה/` | `/api/tracking-tags/` | לא | לא | `tracking_tags` (סריקה) | סריקה בלבד |
| מוכנות לפניות | `/כלים/.../מוכנות-לפניות/` | `/api/lead-readiness/` | לא | לא | `lead_readiness` | סריקה בלבד |
| מחשבונים (5) | ROI, ROAS, CPL, תקציב, עלות אתר | — | לא | לא | מזהה מ-catalog אם נשלח טופס | **אין שליחת טופס** — רק מחשבון + קישור CTA לדף קשר |
| מרכז כלים | `/כלים-בדיקה/` | — | לא | לא | — | ניווט בלבד |
| WhatsApp / טלפון | פוטר / כפתורים | — | לא | לא | — | **ללא אינטגרציה CRM** (אין שליחת טופס) |

## ייחוס שיווקי (כשזמין)

נאסף ב-`resolveLeadSource` מ-`pageUrl` (נשלח מהדפדפן): `utm_*`, `gclid` → שדה `marketing_source`. מקור הטופס (`form_id`) נפרד ממקור השיווק.

## הערות

- שני לידים באותו יום מאותו טלפון + טופס + נתיב → **idempotency_key** מונע כפילות באותו יום; פניות שונות בימים שונים → שורות נפרדות.
- כשל DB **לא** חוסם מייל — `persistAgencyLeadIfEnabled` רץ ב-`after()` ונכשל בשקט בלוגים `[agency-leads]`.
- תשובת `/api/contact/` **לא** מבטיחה שמירת CRM — רק הצלחת שליחת מייל.