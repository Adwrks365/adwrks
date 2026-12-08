import { SCRAPINGDOG_CREDITS_PER_QUERY } from "./scrapingdog-request";

function creditsPerQuery(): number {
  return Number.isFinite(SCRAPINGDOG_CREDITS_PER_QUERY) ? Math.max(1, SCRAPINGDOG_CREDITS_PER_QUERY) : 10;
}

/** Worst-case Scrapingdog credits before cache: organic pages, async AI follow-up, public-profile probes. */
export function estimateScrapingdogFullCheckCredits(input: {
  googlePhraseCount: number;
  includePublicProfiles: boolean;
  maxPagesPerPhrase?: 1 | 2;
}): number {
  const perQuery = creditsPerQuery();
  const pages = input.maxPagesPerPhrase ?? 2;
  const phrases = Math.min(3, Math.max(0, input.googlePhraseCount || 3));
  const organicPerPhrase = pages * perQuery;
  const asyncAiPerPhrase = perQuery;
  const googleBlock = phrases * (organicPerPhrase + asyncAiPerPhrase);
  const profiles = input.includePublicProfiles ? 2 * (pages * perQuery + asyncAiPerPhrase) : 0;
  return googleBlock + profiles;
}