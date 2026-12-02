import { businessNameFromPageTitle } from "./business-name-from-title";

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Names that count as a mention in AI text (short brand vs long page title). */
export function businessMentionAliases(businessName: string | null, domain: string): string[] {
  const aliases = new Set<string>();
  if (businessName?.trim()) {
    const full = businessName.trim();
    aliases.add(full);
    const fromTitle = businessNameFromPageTitle(full);
    if (fromTitle && fromTitle.name !== full) aliases.add(fromTitle.name);
    for (const part of full.split(/\s+[-–|]\s+/)) {
      const p = part.trim();
      if (p.length >= 3) aliases.add(p);
    }
  }
  const bare = domain.replace(/^www\./i, "").split(".")[0];
  if (bare && bare.length >= 3) aliases.add(bare);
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
  const aliases = businessMentionAliases(businessName, domain);
  return textMentionsBusiness(query, aliases);
}