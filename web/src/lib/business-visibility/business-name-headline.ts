const CITY_HINT =
  /ירושלים|תל[- ]?אביב|ת"א|חיפה|באר[- ]?שבע|נתניה|הרצליה|אשדוד|רעננה|פתח[- ]?תקווה|רמת גן|גבעתיים|חולון|בת ים|כפר סבא|ראשון|מודיעין|jerusalem|tel aviv|haifa|ramat gan|givatayim|holon|bat yam/i;

const SERVICE_HINT =
  /הובל|שירות|קידום|פרסום|בניית|ניקיון|שיפוצ|עו"ד|רופא|מסעד|חנות|עיסוי|ספא|טיפול|לק\b|פנים|ג[\u05d9]וף|ראש יפני|massage|facial|spa\b|plumbing|seo\b|ads\b|moving|courier/i;

/**
 * Page title / H1 used for **business name** inference only — service marketing line with a city,
 * not a product or treatment name on its own.
 */
export function looksLikeServiceOrSeoHeadline(segment: string): boolean {
  const s = segment.replace(/\s+/g, " ").trim();
  if (s.length < 4) return false;
  const hasCity = CITY_HINT.test(s);
  const hasService = SERVICE_HINT.test(s);
  if (hasCity && hasService) return true;
  if (/^(?:ה)?(?:שירותים|טיפולים|מוצרים)\s/i.test(s)) return true;
  return false;
}