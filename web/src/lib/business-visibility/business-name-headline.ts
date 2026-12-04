const CITY_HINT =
  /ירושלים|תל[- ]?אביב|ת"א|חיפה|באר[- ]?שבע|נתניה|הרצליה|אשדוד|רעננה|פתח[- ]?תקווה|רמת גן|גבעתיים|חולון|בת ים|כפר סבא|ראשון|מודיעין|jerusalem|tel aviv|haifa|ramat gan|givatayim|holon|bat yam/i;

const SERVICE_HINT =
  /הובל|שירות|קידום|פרסום|בניית|ניקיון|שיפוצ|עו"ד|רופא|מסעד|חנות|עיסוי|ספא|טיפול|לק\b|פנים|ג[\u05d9]וף|ראש יפני|massage|facial|spa\b|plumbing|seo\b|ads\b|moving|courier/i;

/** Segment or H1 that markets a service + area, not the legal/trade name of the business. */
export function looksLikeServiceOrSeoHeadline(segment: string): boolean {
  const s = segment.replace(/\s+/g, " ").trim();
  if (s.length < 4) return false;
  if (/\bbeauty\s+spa\b/i.test(s) || /^s\.?o\.?v\b/i.test(s)) return false;
  const hasCity = CITY_HINT.test(s);
  const hasService = SERVICE_HINT.test(s);
  if (hasCity && hasService) return true;
  if (hasService && s.split(/\s+/).length >= 3 && !/\b(?:ltd|בע[\"״]מ|beauty|spa\s+\w{2,})\b/i.test(s)) {
    return true;
  }
  if (/^(?:ה)?(?:שירותים|טיפולים|מוצרים)\s/i.test(s)) return true;
  return false;
}