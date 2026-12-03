/** Generic hyphenated domain tokens that must not alone imply a business match. */
const GENERIC_DOMAIN_PARTS = new Set([
  "spa",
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
  if (nameComparable.includes(t)) return true;
  return nameComparable.split(/\s+/).some((w) => w === t || w.startsWith(t) || t.startsWith(w));
}

/**
 * Domain slug tokens safe to use when checking if a *customer query* leaks the brand.
 * Weak tokens (e.g. spa from sov-spa.co.il) are omitted unless they appear in the business name.
 */
export function domainTokensForDiscoveryFilter(domain: string, businessName: string | null): string[] {
  const bare = domain.replace(/^www\./i, "").split(".")[0]?.toLowerCase() ?? "";
  if (!bare) return [];
  const nameCmp = businessName ? normalizeComparable(normalizeBrandComparable(businessName)) : "";
  const out = new Set<string>();
  if (bare.length >= 4 && !GENERIC_DOMAIN_PARTS.has(bare)) {
    out.add(bare);
  }
  for (const part of bare.split(/[-_]/)) {
    const p = part.trim();
    if (p.length < 3) continue;
    if (GENERIC_DOMAIN_PARTS.has(p) && !nameContainsToken(nameCmp, p)) continue;
    if (p.length >= 4 || nameContainsToken(nameCmp, p)) out.add(p);
  }
  return [...out];
}

/** Strong tokens for detecting business mentions in AI answers (includes verified domain parts). */
export function domainTokensForMentionDetection(domain: string, businessName: string | null): string[] {
  const bare = domain.replace(/^www\./i, "").split(".")[0]?.toLowerCase() ?? "";
  const tokens = domainTokensForDiscoveryFilter(domain, businessName);
  if (bare.length >= 3 && !tokens.includes(bare)) {
    const nameCmp = businessName ? normalizeComparable(normalizeBrandComparable(businessName)) : "";
    if (bare.length >= 5 || nameContainsToken(nameCmp, bare)) tokens.push(bare);
  }
  return tokens;
}