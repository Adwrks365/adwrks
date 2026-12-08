import { DATAFORSEO_IL_CITIES } from "./data/dataforseo-locations-il";

export const SCRAPINGDOG_TIMEOUT_MS = 45_000;
export const SCRAPINGDOG_CREDITS_PER_QUERY = Number.parseInt(
  process.env.SCRAPINGDOG_CREDITS_PER_QUERY ?? "10",
  10,
);

export type ScrapingdogSearchMode = "advance" | "mobile";

export type ScrapingdogSearchTarget = {
  country: string;
  domain: string;
  language: string;
  location: string;
  searchMode: ScrapingdogSearchMode;
};

/** Desktop uses advance_search. Mobile uses mob_search. The two flags together return HTTP 400. */
export function scrapingdogSearchTarget(input: {
  countryCode: string;
  locationCode: number;
  language: string;
  device: "mobile" | "desktop";
}): ScrapingdogSearchTarget {
  const country = input.countryCode.toUpperCase() === "IL" ? "il" : input.countryCode.toLowerCase();
  const israel = country === "il";
  const city = israel ? DATAFORSEO_IL_CITIES.find((row) => row.code === input.locationCode) : undefined;
  const language = input.language.toLowerCase().startsWith("en") ? "en" : "iw";
  return {
    country,
    domain: israel ? "google.co.il" : "google.com",
    language,
    location: city ? `${city.nameEn},Israel` : israel ? "Israel" : input.countryCode,
    searchMode: input.device === "mobile" ? "mobile" : "advance",
  };
}

export function scrapingdogSearchParams(input: {
  query: string;
  apiKey: string;
  target: ScrapingdogSearchTarget;
  page?: number;
}): URLSearchParams {
  const params = new URLSearchParams({
    api_key: input.apiKey,
    query: input.query,
    country: input.target.country,
    domain: input.target.domain,
    language: input.target.language,
    location: input.target.location,
    page: String(input.page ?? 0),
  });
  if (input.target.searchMode === "mobile") params.set("mob_search", "true");
  else params.set("advance_search", "true");
  if (params.has("advance_search") && params.has("mob_search")) {
    throw new Error("scrapingdog_search_mode_conflict");
  }
  return params;
}
