/** Local keyword suggestions only — no paid OpenAI / external APIs. */

function tokenizeHebrew(text: string): string[] {
  return text
    .split(/[\s,，·|/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

function hostLabel(url: string): string | null {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "");
    const bare = host.split(".")[0];
    if (bare.length >= 3) return bare;
    return null;
  } catch {
    return null;
  }
}

export function suggestGoogleKeywords(input: {
  businessName?: string;
  vertical?: string;
  locationLabel?: string;
  websiteUrl?: string;
  pageTitles?: string[];
  h1Texts?: string[];
}): string[] {
  const out: string[] = [];
  const push = (phrase: string) => {
    const p = phrase.trim().replace(/\s+/g, " ");
    if (p.length >= 2 && p.length <= 120) out.push(p);
  };

  const biz = input.businessName?.trim();
  const vertical = input.vertical?.trim();
  const loc = input.locationLabel?.trim();
  const host = input.websiteUrl ? hostLabel(input.websiteUrl) : null;

  if (biz) {
    push(biz);
    if (loc) push(`${biz} ${loc}`);
    if (vertical) push(`${biz} ${vertical}`);
  }
  if (vertical) {
    push(vertical);
    if (loc) push(`${vertical} ${loc}`);
    push(`${vertical} מומלץ`);
    push(`חברת ${vertical}`);
  }
  if (host && host !== biz) push(host);

  for (const title of input.pageTitles ?? []) {
    for (const t of tokenizeHebrew(title)) {
      if (t.length >= 4) push(t);
    }
  }
  for (const h1 of input.h1Texts ?? []) {
    const t = h1.trim();
    if (t.length >= 3 && t.length <= 80) push(t);
  }

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const p of out) {
    const key = p.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(p);
  }
  return unique.slice(0, 15);
}