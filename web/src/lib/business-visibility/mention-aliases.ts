import { businessNameFromPageTitle } from "./business-name-from-title";
import {
  brandNameVariants,
  domainTokensForDiscoveryFilter,
  domainTokensForMentionDetection,
} from "./brand-identity";

const WEAK_DISCOVERY_ALIAS =
  /^(?:spa|shop|store|app|web|blog|pro|net|il|co|uk|us|io|sov|seo|ads)$/i;

const GENERIC_LEAD_WORD =
  /^(?:חברת|חברות|שירותי|שירות|קבוצת|מרכז|הכי|the|company|group|services?|best|top)$/i;

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Leading words of a multi-word brand ("אקספרס הובלות לדירות" → "אקספרס הובלות"). */
function brandPrefixes(name: string): string[] {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length < 3 || GENERIC_LEAD_WORD.test(words[0]!)) return [];
  const out: string[] = [];
  for (let n = words.length - 1; n >= 2; n -= 1) {
    const prefix = words.slice(0, n).join(" ");
    if (prefix.length >= 6) out.push(prefix);
  }
  return out;
}

function addBrandAliases(set: Set<string>, businessName: string | null | undefined): void {
  if (!businessName?.trim()) return;
  const full = businessName.replace(/\s+/g, " ").trim();
  const candidates = new Set<string>([full, ...brandNameVariants(full)]);
  const fromTitle = businessNameFromPageTitle(full);
  if (fromTitle) candidates.add(fromTitle.name);
  for (const part of full.split(/\s+[-–|·]\s+/)) {
    const p = part.trim();
    if (p.length >= 3) candidates.add(p);
  }
  for (const c of candidates) {
    set.add(c);
    for (const prefix of brandPrefixes(c)) set.add(prefix);
  }
}

/** Names that count as a mention in AI text (short brand vs long page title). */
export function businessMentionAliases(businessName: string | null, domain: string): string[] {
  const aliases = new Set<string>();
  addBrandAliases(aliases, businessName);
  for (const t of domainTokensForMentionDetection(domain, businessName)) {
    aliases.add(t);
  }
  return [...aliases].filter((a) => a.length >= 2);
}

/** Stricter list for discovery-query leak checks (weak domain tokens excluded). */
export function discoveryBrandAliases(businessName: string | null, domain: string): string[] {
  const aliases = new Set<string>();
  addBrandAliases(aliases, businessName);
  for (const t of domainTokensForDiscoveryFilter(domain, businessName)) {
    aliases.add(t);
  }
  return [...aliases].filter((a) => {
    if (a.length < 2) return false;
    if (a.split(/\s+/).length >= 2) return true;
    if (a.length >= 8) return true;
    if (WEAK_DISCOVERY_ALIAS.test(a)) return false;
    return a.length >= 5;
  });
}

export function textMentionsBusiness(text: string, aliases: readonly string[]): boolean {
  for (const alias of aliases) {
    if (new RegExp(escapeRegex(alias), "i").test(text)) return true;
  }
  return false;
}

export function discoveryQueryIncludesBrand(
  query: string,
  businessName: string | null,
  domain: string,
): boolean {
  return textMentionsBusiness(query, discoveryBrandAliases(businessName, domain));
}