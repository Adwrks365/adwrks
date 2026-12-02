# PR #32 — קבלה מקומית (Mock בלבד)

**תאריך:** 2026-12-02  
**ענף:** `feat/business-visibility-upgrade` · [PR #32](https://github.com/Adwrks365/adwrks/pull/32)  
**בסיס:** `http://localhost:3055` עם `BUSINESS_VISIBILITY_AI_PROVIDER=mock`, `SEARCH_VISIBILITY_PROVIDER=mock`

דוח חלקי: הפעלה מחדש של dev עם `SEARCH_VISIBILITY_DEMO_SCENARIO=partial`.

---

## צילומי מסך (מקומי)

| תרחיש | קובץ |
|--------|------|
| דוח מלא — מובייל עברית | `migration-audit/site-check/PR32_he_mobile_full.png` |
| דוח חלקי — מובייל עברית | `migration-audit/site-check/PR32_he_mobile_partial.png` |
| דוח מלא — דסקטופ אנגלית | `migration-audit/site-check/PR32_en_desktop_full.png` |
| אקספרס הובלות — עריכת ביטויים (מובייל) | `migration-audit/site-check/PR32_express_phrases_confirm_he_mobile.png` |
| אקספרס הובלות — דוח אחרי הרצה | `migration-audit/site-check/PR32_express_phrases_he_mobile.png` |

*(קבצי PNG ב־`.gitignore` — פתחו מתיקיית הפרויקט לעיצוב/ניסוח.)*

---

## מה אומת (Mock)

| בדיקה | תוצאה |
|--------|--------|
| עריכת 3 ביטויים לפני הרצה | `phrasesEditable: true` |
| תרחיש אקספרס הובלות (עריכה ידנית לירושלים, ללא כלל בדומיין) | שלושת הביטויים ב־`phrasesUsed` |
| דוח חלקי — תוצאות קודמות מוצגות | כרטיסי ציון + שורות Google שנותרו |
| תוצאה חסרה מסומנת + מוחרגת מהמונה | `partialMissingBlock: true`, `missingRowStyle: 1`, כרטיס אורגני **2/2** (לא 2/3) |
| אין כפתור ניסיון חוזר בדוח חלקי | אין `onRetry` כש־`visibilityReport.partial` |
| דוח + פרטים טכניים לפני טופס | `reportBeforeForm.ok: true` |
| `lead_submit` פעם אחת (POST ל־`/api/contact/` מדומה) | `leadSubmitCount: 1` בדוח מלא HE מובייל |
| Typecheck | `npm run typecheck` עבר |

---

## סקריפט

```bash
# מלא + אנגלית + אקספרס (dev רגיל mock)
node scripts/qa-pr32-acceptance.mjs --flow=he-mobile-full
node scripts/qa-pr32-acceptance.mjs --flow=en-desktop-full
node scripts/qa-pr32-acceptance.mjs --flow=express-phrases

# חלקי — אחרי restart dev עם SEARCH_VISIBILITY_DEMO_SCENARIO=partial
node scripts/qa-pr32-acceptance.mjs --flow=he-mobile-partial
```

גולמי: `migration-audit/site-check/PR32_ACCEPTANCE.json` (מתעדכן בכל ריצה).

---

## לא אומת כאן (בעלים — אתר חי / Preview)

- DataForSEO / OpenAI חיים מול rank-tracking וצילום AI
- ניסיון חוזר שמריץ **רק** ספק שנכשל בלי מכסה (נדרש `checkId` + `retryScope` ב־API — ראה תיעוד PR)
- משלוח ליד אמיתי, פריסה, מיזוג

---

## שינויי UX בקבלה

- רשימת «תוצאות שלא התקבלו» בדוח חלקי + הערה על ניסיון חוזר עתידי
- הסרת כפתור «נסו שוב» כשדוח חלקי כבר קיים (מניעת הרצה מלאה שתצרוך מכסה)
- מוני כרטיסים ללא fallback ל־`rows.length` כששורה נכשלה