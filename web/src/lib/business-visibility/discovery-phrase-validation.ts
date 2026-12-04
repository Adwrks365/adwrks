import type { BusinessVisibilityLocale } from "./types";
import { discoveryQueryIncludesBrand } from "./mention-aliases";

export function findBrandLeakingDiscoveryPhrase(
  phrases: readonly string[],
  businessName: string | null,
  domain: string,
): number {
  return phrases.findIndex((p) => {
    const t = p.trim();
    if (!t) return false;
    return discoveryQueryIncludesBrand(t, businessName, domain);
  });
}

export function discoveryPhraseBrandError(
  locale: BusinessVisibilityLocale,
  phrase: string,
): string {
  return locale === "en"
    ? `Phrase «${phrase}» includes the business name or domain. Discovery phrases should be what customers search before they know your business.`
    : `הביטוי «${phrase}» כולל את שם העסק או הדומיין. ביטויי גילוי צריכים לשקף מה לקוחות מחפשים לפני שהם מכירים את העסק.`;
}

export function assertDiscoveryPhrasesValid(
  phrases: readonly string[],
  businessName: string | null,
  domain: string,
  locale: BusinessVisibilityLocale,
): { ok: true } | { ok: false; index: number; message: string } {
  const idx = findBrandLeakingDiscoveryPhrase(phrases, businessName, domain);
  if (idx < 0) return { ok: true };
  return {
    ok: false,
    index: idx,
    message: discoveryPhraseBrandError(locale, phrases[idx]!.trim()),
  };
}