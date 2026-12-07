/** Industry / role words that must not alone identify a specific business in AI text. */
export const GENERIC_BRAND_TOKENS = new Set([
  "spa",
  "beauty",
  "company",
  "services",
  "service",
  "seo",
  "ads",
  "shop",
  "store",
  "moving",
  "movers",
  "הובלות",
  "הובלה",
  "ספא",
  "יופי",
  "שירותים",
  "שירות",
  "חברה",
  "חברת",
  "shop",
  "store",
  "app",
  "web",
  "blog",
  "pro",
  "net",
  "online",
  "site",
  "group",
  "team",
  "co",
  "il",
  "uk",
  "us",
  "io",
  "hq",
  "api",
  "dev",
  "my",
  "get",
  "go",
  "the",
  "new",
  "best",
  "top",
  "hub",
  "lab",
  "labs",
]);

function normalizeComparable(s: string): string {
  return s
    .replace(/[.·']/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** Collapses punctuation variants: S.O.V Beauty Spa → SOV Beauty Spa. */
export function normalizeBrandComparable(name: string): string {
  return name.replace(/[.·']/g, "").replace(/\s+/g, " ").trim();
}

/** Extra spellings used only for mention detection, not for discovery brand-leak checks. */
export function brandNameVariants(businessName: string | null | undefined): string[] {
  if (!businessName?.trim()) return [];
  const raw = businessName.replace(/\s+/g, " ").trim();
  const out = new Set<string>([raw, normalizeBrandComparable(raw)]);
  const punctStripped = raw.replace(/[.·']/g, " ").replace(/\s+/g, " ").trim();
  if (punctStripped.length >= 3) out.add(punctStripped);
  const compact = punctStripped.replace(/\s+/g, "");
  if (compact.length >= 4) out.add(compact);
  for (const part of raw.split(/\s+[-–|·]\s+/)) {
    const p = part.trim();
    if (p.length >= 3) out.add(p);
  }
  const words = punctStripped.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    for (let i = 0; i < words.length - 1; i += 1) {
      const pair = words.slice(i, i + 2).join(" ");
      if (pair.length >= 5) out.add(pair);
    }
  }
  return [...out];
}

function nameContainsToken(nameComparable: string, token: string): boolean {
  const t = token.toLowerCase();
  if (GENERIC_BRAND_TOKENS.has(t)) return false;
  if (nameComparable.includes(t)) return true;
  return nameComparable.split(/\s+/).some((w) => w === t || w.startsWith(t) || t.startsWith(w));
}

/**
 * Domain slug tokens safe to use when checking if a *customer query* leaks the brand.
 * Weak tokens (e.g. spa from sov-spa.co.il) are omitted unless they appear in the business name.
 */
const DOMAIN_SLUG_HE_ALIASES: Record<string, string> = {
  express: "אקספרס",
};

/** Pair Hebrew slug alias with service wording on the site (e.g. express + הובלות → אקספרס הובלות). */
export function brandHintFromDomainAndOfferings(domain: string, offerings: readonly string[]): string | null {
  const bare = domain.replace(/^www\./i, "").split(".")[0]?.toLowerCase() ?? "";
  if (!bare) return null;
  const serviceLine = offerings.some((o) => /הובלות|הובלה|moving|movers/i.test(o));
  if (!serviceLine) return null;
  for (const part of bare.split(/[-_]/)) {
    const he = DOMAIN_SLUG_HE_ALIASES[part.toLowerCase()];
    if (!he) continue;
    if (/hovalot|moving/i.test(bare) || offerings.some((o) => /הובל/i.test(o))) {
      return `${he} הובלות`.replace(/\s+/g, " ").trim();
    }
    return he;
  }
  return null;
}

export function domainTokensForDiscoveryFilter(domain: string, businessName: string | null): string[] {
  const bare = domain.replace(/^www\./i, "").split(".")[0]?.toLowerCase() ?? "";
  if (!bare) return [];
  const nameCmp = businessName ? normalizeComparable(normalizeBrandComparable(businessName)) : "";
  const out = new Set<string>();
  if (bare.length >= 4 && !GENERIC_BRAND_TOKENS.has(bare)) {
    out.add(bare);
  }
  for (const part of bare.split(/[-_]/)) {
    const p = part.trim();
    if (p.length < 3) continue;
    if (GENERIC_BRAND_TOKENS.has(p) && !nameContainsToken(nameCmp, p)) continue;
    if (p.length >= 4 || nameContainsToken(nameCmp, p)) out.add(p);
    const heAlias = DOMAIN_SLUG_HE_ALIASES[p.toLowerCase()];
    if (heAlias) out.add(heAlias);
  }
  return [...out];
}

/** Strong domain tokens for mention detection — same strict rules as discovery (no generic spa/shop alone). */
export function domainTokensForMentionDetection(domain: string, businessName: string | null): string[] {
  return domainTokensForDiscoveryFilter(domain, businessName);
}