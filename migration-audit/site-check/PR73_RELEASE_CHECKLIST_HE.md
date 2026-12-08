# PR #73 — צ'קליסט פרסום (לאחר אישור בעלים)

## לפני מיזוג

- [ ] CI ירוק: Vercel Preview על `c0f69ca` (או מאוחר יותר)
- [ ] בעלים אישר Preview חזותי (mega menu, 6 עמודים, מאמרי embed)
- [ ] אין חסמים פתוחים בדוח `PR73_FINAL_VERIFICATION_HE.md`

## מיזוג

- [ ] Merge **רק** PR #73 → `main` (לא #74)
- [ ] אין SQL, אין שינוי env Production, אין שינוי Google Ads

## אחרי מיזוג — Vercel Production

- [ ] Deployment Production הושלם (Vercel dashboard)
- [ ] HTTP 200: `/`, `/en/`, `/כלי-בדיקה/`, `/en/tools/`, 4 עמודי כלים, `/בדיקת-אתר/`
- [ ] Header + מגה תפריט «כלי בדיקה» (3 כלים בלבד)
- [ ] מאמרי מהירות/ROI — embed תקין
- [ ] `sitemap.xml` / `sitemap-he.xml` כוללים נתיבי כלים
- [ ] GA4 / Ads — דגימה ב-Realtime (ללא שינוי קוד מדידה)
- [ ] בדיקת אתר — סריקה mock/קלה בלבד; **אין** קריאות DataForSEO בתשלום עד טעינת חשבון

## Rollback

- [ ] Revert commit מיזוג #73 ב-GitHub או Redeploy ל-deployment קודם ב-Vercel
- [ ] אימות `/בדיקת-אתר/` ו-homepage אחרי rollback