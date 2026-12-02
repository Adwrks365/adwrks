# Tel Aviv location page — SEO/AEO/CRO pilot (2026)

**Branch:** `feat/tel-aviv-location-pilot-seo`  
**Scope:** Hebrew `/סוכנות-שיווק-דיגיטלי-בתל-אביב/` only — flag `TEL_AVIV_PILOT_ENABLED` in `tel-aviv-pilot-he.ts`  
**Production:** לא לפרוס ללא אישור מפורש (PR + Preview)

## מבנה לפני / אחרי

| אזור | לפני | אחרי (פיילוט) |
|------|------|----------------|
| Hero | H1 מ־copy + יירו קצר, 2 CTAs | H1/ליד לפי בריף, 3 CTAs (ייעוץ, בדיקת אתר, טלפון), שורת יתרונות |
| אמון | ללא רצועה ייעודית | Trust bar: Google + Meta Partner, מאז 2018, 185+, פריסה ארצית |
| שירותים | אחרי אתגרים, בלוקים גנריים משותפים | מיד אחרי אמון — 6 כרטיסים עם קישור לעמודי שירות |
| בידול / מחיר / סוגי עסקים | חלקי / מפוזר | מקטעים ייעודיים עם גרידים |
| תל אביב מקומי | challenges מ־copy | מדריך מעשי + דוגמה (לא מקרה לקוח) |
| פריסה ארצית | workIntro משותף | מקטע «שירות מקומי, חשיבה ארצית» |
| תהליך | workSteps משותפים | 4 שלבים לפי בריף + CTA |
| המלצות | לא בעמוד | 3 ציטוטים מאומתים מ־`contact-content` + קישורים |
| בדיקת אתר | לא בעמוד | CTA ל־`/בדיקת-אתר/` |
| FAQ | 3–4 שאלות | 10 שאלות לפי בריף |
| טופס | כותרות מ־local-content | כותרת/כפתור לפי CRO בריף |
| Metadata | `location-seo-meta-2026` | Title/Description פיילוט |
| Schema | Service + FAQ רגיל | FAQ מורחב, `areaServed`: תל אביב + ישראל |

## קבצים ששונו / נוספו

**חדש:**

- `web/src/lib/pages/locations/pilot/tel-aviv-pilot-he.ts` — תוכן
- `web/src/lib/pages/locations/pilot/tel-aviv-pilot-gate.ts` — מזהה עמוד פיילוט
- `web/src/lib/pages/locations/pilot/tel-aviv-pilot-schema.ts` — JSON-LD
- `web/src/components/locations/pilot/TelAvivPilotLandingPage.tsx` — UI

**עודכן:**

- `web/src/app/[locale]/[[...slug]]/page.tsx` — רouting + meta לפיילוט
- `web/src/components/locations/LocationPageContactForm.tsx` — `submitLabel` אופציונלי
- `web/src/app/globals.css` — סגנונות `loc-pilot-*` ו־`sp-hero--location-pilot` בלבד

**לא שונו:** עמוד הבית, עמודי שירות אחרים, URL, מנוע בדיקת אתר, טפסים/API.

## Metadata (פיילוט)

- **Title:** שיווק דיגיטלי בתל אביב \| פרסום וקידום עסקים – ADWRKS 365
- **Description:** לפי בריף §16

## QA מקומי

- [x] `npm run build` ב־`web/` — הצלחה
- [ ] Desktop / Mobile 390px — ידני ב־Preview
- [ ] H1 יחיד, היררכיית H2/H3
- [ ] קישורים פנימיים (שירותים, מחירון, בדיקת אתר, אודות, המלצות)
- [ ] טלפון `tel:0795599449`
- [ ] עמודי ערים אחרים — ללא שינוי (אין pilot gate)

## צילומי מסך

להשלים מ־Vercel Preview לאחר פתיחת PR.

## המלצה להמשך

להפריד רכיבים משותפים מ־`pilot/` לאחר אישור בעלים, ולהעביר תוכן עיר־ספציפי ל־`pilot/{city}-he.ts` — בלי merge אוטומטי לכל הערים.