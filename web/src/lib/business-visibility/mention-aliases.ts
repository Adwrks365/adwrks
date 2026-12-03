import { businessNameFromPageTitle } from "./business-name-from-title";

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

/** Names that count as a mention in AI text (short brand vs long page title). */
export function businessMentionAliases(businessName: string | null, domain: string): string[] {
  const aliases = new Set<string>();
  if (businessName?.trim()) {
    const full = businessName.replace(/\s+/g, " ").trim();
    const candidates = new Set<string>([full]);
    const fromTitle = businessNameFromPageTitle(full);
    if (fromTitle) candidates.add(fromTitle.name);
    for (const part of full.split(/\s+[-–|·]\s+/)) {
      const p = part.trim();
      if (p.length >= 3 && p !== full && fromTitle && p === fromTitle.name) candidates.add(p);
    }
    for (const c of candidates) {
      aliases.add(c);
      for (const prefix of brandPrefixes(c)) aliases.add(prefix);
    }
  }
  const bare = domain.replace(/^www\./i, "").split(".")[0];
  if (bare) {
    if (bare.length >= 2) aliases.add(bare);
    for (const part of bare.split(/[-_]/)) {
      const p = part.trim();
      if (p.length >= 3) aliases.add(p);
    }
  }
  return [...aliases].filter((a) => a.length >= 2);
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
  return textMentionsBusiness(query, businessMentionAliases(businessName, domain));
}
