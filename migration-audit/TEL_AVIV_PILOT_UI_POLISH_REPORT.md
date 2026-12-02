# דוח UI/UX Polish — פיילוט תל אביב (PR #29)

**תאריך:** 2026-12-02  
**ענף:** `feat/tel-aviv-location-pilot-seo`  
**סטטוס:** מוכן לאישור Preview — **ללא מיזוג**

## שינויים עיקריים

| נושא | פעולה |
|------|--------|
| Hero + breadcrumb | Hero עצמאי (`TelAvivPilotHero`); תוכן מלא בתוך ה-header; breadcrumb בבר נפרד ללא margin שלילי / overflow מוסתר |
| יישור | מקטעים מרכזיים; כרטיסים ורשימות RTL |
| Trust bar | לוגואים Google/Meta גדולים + סטטיסטיקות מודגשות |
| שירותים | גריד 3×2, אייקונים, גובה אחיד, hover עדין, «למידע נוסף» |
| יתרונות/מחיר | גריד 3×2 עם אייקון; CTA ממורכז; tagline |
| סוגי עסקים | 6 כרטיסים קומפקטיים עם אייקון |
| מקומי/ארצי | שתי עמודות + תמונה editorial; כרטיסי דוגמה |
| תהליך | 4 שלבים בשורה (דסקטופ) + מספר ואייקון |
| בדיקת אתר | באנר עם רקע ואייקון |
| FAQ | רוחב ~52rem, טקסט מוגדל |
| טופס | כרטיס ממורכז עד ~42rem |
| CSS | ממוקם תחת `.sp-page--tel-aviv-pilot` בלבד |

## בדיקות

- `npm run build` — עבר
- רגרסיה ערים (בסקריפט QA) — חיפה / ירושלים / כרמיאל ללא פיילוט

## צילומי מסך

תיקייה: `migration-audit/tel-aviv-pilot-qa/`

- `tel-aviv-pilot-desktop-1440.png`, `tel-aviv-pilot-mobile-390.png`
- רוחבים: `1280`, `1024`, `768`, `360`
- מוקדים: `tel-aviv-pilot-focus-{hero,trust,services,value,contact}-1440.png`

## Preview

https://adwrks-git-feat-tel-aviv-location-pilot-seo-adwrks.vercel.app/סוכנות-שיווק-דיגיטלי-בתל-אביב/

## קבצים

- `web/src/components/locations/pilot/TelAvivPilotHero.tsx` (חדש)
- `web/src/components/locations/pilot/PilotIcon.tsx` (חדש)
- `web/src/components/locations/pilot/TelAvivPilotProcess.tsx` (חדש)
- `web/src/components/locations/pilot/TelAvivPilotLandingPage.tsx`
- `web/src/lib/pages/locations/pilot/tel-aviv-pilot-he.ts` (אייקונים, benefitCards, טקסט בדיקת אתר)
- `web/src/app/globals.css`
- `web/scripts/qa-tel-aviv-pilot-preview.mjs`

**לא בוצע:** merge, production deploy, שינוי קומפוננטות גלובליות מחוץ ל-scope הפיילוט.