import { businessNameFromPageTitle } from "./business-name-from-title";
import {
  brandNameVariants,
  domainTokensForDiscoveryFilter,
  GENERIC_BRAND_TOKENS,
} from "./brand-identity";

const WEAK_DISCOVERY_ALIAS =
  /^(?:spa|shop|store|app|web|blog|pro|net|il|co|uk|us|io|sov|seo|ads|beauty|company|services?)$/i;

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

function isStrongMentionAlias(alias: string, businessName: string | null): boolean {
  const trimmed = alias.trim();
  if (trimmed.length < 2) return false;
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return !words.every((w) => GENERIC_BRAND_TOKENS.has(w.toLowerCase()));
  }
  const lower = trimmed.toLowerCase();
  if (GENERIC_BRAND_TOKENS.has(lower) || WEAK_DISCOVERY_ALIAS.test(trimmed)) return false;
  if (trimmed.length >= 8) return true;
  if (trimmed.length >= 5) return true;
  if (businessName && trimmed.length >= 3) {
    const re = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escapeRegex(trimmed)}(?:[^\\p{L}\\p{N}]|$)`, "iu");
    return re.test(businessName);
  }
  return false;
}

/** Names that count as a mention in AI text (short brand vs long page title). */
export function businessMentionAliases(businessName: string | null, domain: string): string[] {
  const aliases = new Set<string>();
  addBrandAliases(aliases, businessName);
  for (const t of domainTokensForDiscoveryFilter(domain, businessName)) {
    aliases.add(t);
  }
  return [...aliases].filter((a) => isStrongMentionAlias(a, businessName));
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

export function mentionRegex(alias: string): RegExp {
  const esc = escapeRegex(alias.trim());
  const words = alias.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const inner = esc.replace(/\s+/g, "\\s+");
    return new RegExp(`(?:^|[^\\p{L}\\p{N}])${inner}(?:[^\\p{L}\\p{N}]|$)`, "iu");
  }
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${esc}(?:[^\\p{L}\\p{N}]|$)`, "iu");
}

export function domainMentionRegex(domain: string): RegExp {
  const bare = domain.replace(/^www\./i, "").trim();
  const esc = escapeRegex(bare);
  return new RegExp(
    `(?:^|[^\\p{L}\\p{N}])(?:https?://(?:www\\.)?)?${esc}(?:[/:?#\\s]|[^\\p{L}\\p{N}].|$)`,
    "iu",
  );
}

export function textMentionsDomain(text: string, domain: string): boolean {
  return domainMentionRegex(domain).test(text);
}

export function domainEvidenceSnippet(text: string, domain: string, maxLen = 160): string | null {
  const re = domainMentionRegex(domain);
  const m = re.exec(text);
  if (!m || m.index == null) return null;
  const start = Math.max(0, m.index - 48);
  const end = Math.min(text.length, m.index + m[0].length + 72);
  const slice = text.slice(start, end).replace(/\s+/g, " ").trim();
  return slice.length > maxLen ? `${slice.slice(0, maxLen - 1)}…` : slice;
}

export function textMentionsBusiness(text: string, aliases: readonly string[]): boolean {
  for (const alias of aliases) {
    if (mentionRegex(alias).test(text)) return true;
  }
  return false;
}

export function mentionEvidenceSnippet(text: string, aliases: readonly string[], maxLen = 160): string | null {
  for (const alias of aliases) {
    const re = mentionRegex(alias);
    const m = re.exec(text);
    if (!m || m.index == null) continue;
    const start = Math.max(0, m.index - 48);
    const end = Math.min(text.length, m.index + m[0].length + 72);
    const slice = text.slice(start, end).replace(/\s+/g, " ").trim();
    return slice.length > maxLen ? `${slice.slice(0, maxLen - 1)}…` : slice;
  }
  return null;
}

/** Looser left edge for multi-word brands in customer queries (e.g. Hebrew «לאקספרס הובלות»). */
function discoveryMentionRegex(alias: string): RegExp {
  const trimmed = alias.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const esc = escapeRegex(trimmed);
  if (words.length >= 2) {
    return new RegExp(`${esc.replace(/\s+/g, "\\s+")}(?:[^\\p{L}\\p{N}]|$)`, "iu");
  }
  return mentionRegex(trimmed);
}

export function discoveryQueryIncludesBrand(
  query: string,
  businessName: string | null,
  domain: string,
): boolean {
  for (const alias of discoveryBrandAliases(businessName, domain)) {
    if (discoveryMentionRegex(alias).test(query)) return true;
  }
  return false;
}