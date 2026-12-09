# שיפור CTA ומעבר ל-footer — מרכז כלים

**הערה:** PR #73 כבר מוזג ל-`main`. העדכון בענף `feat/tools-hub-cta-polish` (follow-up, ללא merge).

## מה שופר

### CTA תחתון (hub בלבד)
- רכיב ייעודי `ToolsHubClosingCta` במקום `ToolPageCtaBand` הגנרי.
- היררכיה: eyebrow → כותרת חדה יותר → גוף → כפתורים בולטים → micro-copy (למה ייעוץ).
- פאנל פנימי עם מסגרת, צל ורקע שקוף — תחושת «מקטע סיום» פרימיום.

### הפרדה מה-footer
- רצועת מעבר `tools-hub-before-footer` (gradient בהיר → כהה + גבול עליון).
- ריווח נוסף אחרי FAQ; CTA לא «נשפך» ישירות לפוטר.

### תוכן (HE/EN)
- נוסחו מחדש `ctaEyebrow`, `ctaTitle`, `ctaBody`, `ctaMicroCopy` ב-`hub-content.ts`.

## ללא שינוי
- עמודי מהירות/ROI — עדיין `ToolPageCtaBand`.
- API · analytics · routes · SQL · #74.

## צילומים
`migration-audit/site-check/pr73-screenshots/`:
- `hub-he-desktop-cta-polish.png`
- `hub-he-mobile-cta-polish.png`
- `hub-he-cta-footer.png`