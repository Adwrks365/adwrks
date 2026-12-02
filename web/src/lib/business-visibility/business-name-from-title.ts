const TITLE_SEP = /\s+[-–|]\s+/;

const CITY_HINT =
  /ירושלים|תל[- ]?אביב|חיפה|באר[- ]?שבע|נתניה|הרצליה|אשדוד|רעננה|פתח[- ]?תקווה|jerusalem|tel aviv|haifa/i;

/** Segment that reads like a service + location line in the title, not a brand name. */
function looksLikeServiceLocationLine(segment: string): boolean {
  const s = segment.trim();
  if (s.length < 4) return false;
  const hasCity = CITY_HINT.test(s);
  const hasService =
    /הובל|שירות|קידום|פרסום|בניית|ניקיון|שיפוצ|עו"ד|רופא|מסעד|חנות|moving|plumbing|seo|ads/i.test(s);
  return hasCity && hasService;
}

function titleSegments(title: string): string[] {
  return title
    .split(TITLE_SEP)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function businessNameFromPageTitle(title: string): { name: string; certain: boolean } | null {
  const raw = title.replace(/\s+/g, " ").trim();
  if (!raw) return null;

  const parts = titleSegments(raw);
  if (parts.length >= 2) {
    const brandCandidates = parts.filter((p) => !looksLikeServiceLocationLine(p));
    if (brandCandidates.length === 1) {
      return { name: brandCandidates[0]!, certain: true };
    }
    if (brandCandidates.length > 1) {
      return { name: brandCandidates[brandCandidates.length - 1]!, certain: false };
    }
    const last = parts[parts.length - 1]!;
    const first = parts[0]!;
    if (looksLikeServiceLocationLine(first) && !looksLikeServiceLocationLine(last)) {
      return { name: last, certain: true };
    }
    return { name: last, certain: false };
  }

  const single = parts[0] ?? raw;
  if (looksLikeServiceLocationLine(single)) {
    return { name: single, certain: false };
  }
  return { name: single.replace(TITLE_SEP, "").trim(), certain: false };
}

export function serviceAreaFromCorpus(text: string): string[] {
  const areas: string[] = [];
  const patterns: { re: RegExp; label: string }[] = [
    { re: /ירושלים/, label: "ירושלים" },
    { re: /תל[- ]?אביב|ת"א/i, label: "תל אביב" },
    { re: /חיפה/, label: "חיפה" },
    { re: /באר[- ]?שבע/, label: "באר שבע" },
    { re: /נתניה/, label: "נתניה" },
  ];
  for (const { re, label } of patterns) {
    if (re.test(text) && !areas.includes(label)) areas.push(label);
  }
  return areas;
}

export function metaContentFromHtml(html: string, key: string): string | null {
  const esc = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    `<meta[^>]+(?:property|name)\\s*=\\s*["']${esc}["'][^>]+content\\s*=\\s*["']([^"']+)["']`,
    "i",
  );
  const m = html.match(re);
  if (m?.[1]) return m[1].trim();
  const re2 = new RegExp(
    `<meta[^>]+content\\s*=\\s*["']([^"']+)["'][^>]+(?:property|name)\\s*=\\s*["']${esc}["']`,
    "i",
  );
  const m2 = html.match(re2);
  return m2?.[1]?.trim() ?? null;
}