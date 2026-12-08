import { isGoogleMapsProfileUrl } from "../site-check/google-maps-profile";
import {
  dedupeByUrl,
  evaluatePublicPresenceMatch,
  mergePresenceFindings,
  normalizePresenceUrl,
  presenceProfileKey,
  urlOnBusinessDomain,
} from "./external-presence-match";
import { presenceEvidenceText } from "./presence-display";
import type { BusinessProfile, PublicProfileFinding } from "./types";
import type { BusinessVisibilityLocale } from "./types";
import { resolveSerpUrl } from "@/lib/search-visibility/goto-url";
import { paidSearchProvider } from "@/lib/search-visibility/provider-mode";
import { fetchScrapingdogQuery } from "@/lib/search-visibility/scrapingdog-provider";
import { scrapingdogSearchTarget } from "@/lib/search-visibility/scrapingdog-request";
import {
  DATAFORSEO_REQUEST_TIMEOUT_MS,
  dataforSeoOrganicTaskBase,
} from "@/lib/search-visibility/dataforseo-request-options";
import {
  dataForSeoTaskFailureReason,
  dataForSeoTaskHasResult,
  readDataForSeoTaskMeta,
  type RawDataForSeoJson,
} from "@/lib/search-visibility/dataforseo-response";
import { logDataForSeoServerEvent } from "@/lib/search-visibility/dataforseo-server-log";

const API_URL = "https://api.dataforseo.com/v3/serp/google/organic/live/advanced";
const PUBLIC_SEARCH_ENDPOINT = "serp/google/organic/live/advanced";

const LOCATION_CODES: Record<string, number> = {
  IL: 2376,
  US: 2840,
  GB: 2826,
  DE: 2276,
};

type SerpItem = { type?: string; url?: string; title?: string };

function domainInUrl(url: string, domain: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
    const target = domain.replace(/^www\./i, "").toLowerCase();
    return host === target || host.endsWith(`.${target}`);
  } catch {
    return false;
  }
}

function classifyUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (isGoogleMapsProfileUrl(parsed)) return "Google Maps";
  } catch {
    return null;
  }
  if (/linkedin\.com\/(company|showcase)\//i.test(url)) return "LinkedIn";
  if (/facebook\.com\//i.test(url)) return "Facebook";
  if (/instagram\.com\//i.test(url)) return "Instagram";
  if (/g2\.com\//i.test(url)) return "G2";
  if (/youtube\.com\//i.test(url)) return "YouTube";
  if (/yelp\.com\//i.test(url)) return "Yelp";
  if (/tripadvisor\./i.test(url)) return "Tripadvisor";
  if (/b144\.co\.il\//i.test(url)) return "b144";
  if (/zap\.co\.il\//i.test(url)) return "Zap";
  if (/wikipedia\.org\//i.test(url)) return "Wikipedia";
  if (/crunchbase\.com\//i.test(url)) return "Crunchbase";
  if (/trustpilot\.com\//i.test(url)) return "Trustpilot";
  if (/tiktok\.com\/@/i.test(url)) return "TikTok";
  if (/x\.com\/|twitter\.com\//i.test(url)) return "X";
  return "Web";
}

export type PublicProfileSearchQueryFailure = {
  query: string;
  failureReason: string;
  taskStatusCode: number | null;
};

export type PublicProfileSearchResult = {
  enabled: boolean;
  /** Public SERP search actually returned rows (not the same as enabled credentials). */
  searchRan: boolean;
  /** One or more queries succeeded while another failed. */
  partial: boolean;
  queriesSucceeded: number;
  queriesTotal: number;
  failedQueries: PublicProfileSearchQueryFailure[];
  note: string;
  findings: PublicProfileFinding[];
  possibleMatches: PublicProfileFinding[];
  externalWebMentions: PublicProfileFinding[];
};

function logPublicSearch(checkId: string | undefined, message: string): void {
  if (!checkId) return;
  console.info(`[business-visibility:${checkId}] public-profile-search ${message}`);
}

function isProviderTaskFailure(reason: string | null): boolean {
  if (!reason) return false;
  return reason.startsWith("api_") || reason.startsWith("task_");
}

type QueryFetchOutcome =
  | { kind: "ok"; query: string; items: SerpItem[] }
  | { kind: "provider_error"; query: string; meta: ReturnType<typeof readDataForSeoTaskMeta>; failureReason: string }
  | { kind: "http_error"; query: string; httpStatus: number }
  | { kind: "transport_error"; query: string; errorName: string };

export async function searchPublicProfiles(input: {
  locale: BusinessVisibilityLocale;
  profile: BusinessProfile;
  checkId?: string;
  locationCode?: number;
  siteLinkedProfileUrls?: readonly string[];
}): Promise<PublicProfileSearchResult> {
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  const offline =
    input.locale === "en"
      ? "This check covered only profiles linked from the website. Public profile search was not available."
      : "הבדיקה כיסתה רק פרופילים שקושרו מהאתר. חיפוש פרופילים ציבורי לא היה זמין.";

  const name = input.profile.businessName ?? input.profile.domain;
  const queries = [`${name} ${input.profile.targetMarket.countryLabel}`, `${input.profile.domain}`];

  const empty = {
    enabled: false,
    searchRan: false,
    partial: false,
    queriesSucceeded: 0,
    queriesTotal: queries.length,
    failedQueries: [] as PublicProfileSearchQueryFailure[],
    note: offline,
    findings: [],
    possibleMatches: [],
    externalWebMentions: [],
  };

  if (paidSearchProvider() === "scrapingdog") {
    const apiKey = process.env.SCRAPINGDOG_API_KEY?.trim();
    if (!apiKey) {
      logPublicSearch(input.checkId, "skipped missing_scrapingdog_api_key");
      return empty;
    }
    const location = input.locationCode ?? LOCATION_CODES[input.profile.targetMarket.countryCode] ?? LOCATION_CODES.IL!;
    const language = input.profile.targetMarket.searchLanguage === "en" ? "en" : "he";
    const target = scrapingdogSearchTarget({
      countryCode: input.profile.targetMarket.countryCode,
      locationCode: location,
      language,
      device: "desktop",
    });
    const verified: PublicProfileFinding[] = [];
    const possible: PublicProfileFinding[] = [];
    const webMentions: PublicProfileFinding[] = [];
    const seenUrls = new Set<string>();
    let answered = 0;
    for (const query of queries) {
      const result = await fetchScrapingdogQuery({
        query,
        apiKey,
        target,
        domain: input.profile.domain,
        homeUrl: `https://${input.profile.domain}/`,
        locationCode: location,
        language,
        device: "desktop",
        maxPages: 1,
      });
      if (result.row.organicDepthChecked === 0 && result.row.partialError) continue;
      answered += 1;
      for (const row of result.row.providerTrace?.topOrganic ?? []) {
        if (row.unresolved || !row.url) continue;
        const normalized = row.url.split("#")[0]!.toLowerCase();
        if (seenUrls.has(normalized) || urlOnBusinessDomain(row.url, input.profile.domain)) continue;
        seenUrls.add(normalized);
        const platform = classifyUrl(row.url);
        if (!platform) continue;
        const match = evaluatePublicPresenceMatch({
          url: row.url,
          title: row.domain,
          profile: input.profile,
          siteLinkedProfileUrls: input.siteLinkedProfileUrls,
        });
        const webPlatform = input.locale === "en" ? "Web mention" : "אזכור ברשת";
        const platformLabel = platform === "Web" ? webPlatform : platform;
        const finding: PublicProfileFinding = {
          platform: platformLabel,
          url: row.url,
          status: match.verified ? "verified" : "needs_verification",
          presenceKind: match.verified ? "mention" : "unverified_match",
          sourceType: platform,
          resultTitle: row.domain || null,
          verifiedInPublicSearch: match.verified,
          linkedFromSite: false,
          evidence: presenceEvidenceText(
            {
              platform: platformLabel,
              url: row.url,
              status: match.verified ? "verified" : "needs_verification",
              presenceKind: match.verified ? "mention" : "unverified_match",
              evidence: row.domain,
            },
            input.locale,
          ),
        };
        if (platform === "Web") {
          if (match.verified) webMentions.push(finding);
          else possible.push(finding);
        } else if (match.verified) verified.push(finding);
        else possible.push(finding);
      }
    }
    if (answered === 0) {
      logPublicSearch(input.checkId, "scrapingdog profile search unavailable");
      return { ...empty, enabled: true };
    }
    return {
      enabled: true,
      searchRan: true,
      partial: answered < queries.length,
      queriesSucceeded: answered,
      queriesTotal: queries.length,
      failedQueries: [],
      note:
        input.locale === "en"
          ? "Public profiles were looked up in the checked Google results."
          : "פרופילים ציבוריים חולצו מתוצאות גוגל שנבדקו.",
      findings: mergePresenceFindings(verified),
      possibleMatches: mergePresenceFindings(possible).slice(0, 6),
      externalWebMentions: mergePresenceFindings(webMentions).slice(0, 4),
    };
  }

  if (!login || !password) {
    logPublicSearch(input.checkId, "skipped missing_dataforseo_credentials");
    return empty;
  }

  const location = input.locationCode ?? LOCATION_CODES[input.profile.targetMarket.countryCode] ?? LOCATION_CODES.IL!;

  const verified: PublicProfileFinding[] = [];
  const possible: PublicProfileFinding[] = [];
  const webMentions: PublicProfileFinding[] = [];
  const seenUrls = new Set<string>();
  let lastHttp: number | null = null;
  let lastError: string | null = null;
  let lastFailureReason: string | null = null;

  const responses: QueryFetchOutcome[] = await Promise.all(
    queries.map(async (query): Promise<QueryFetchOutcome> => {
      const t0 = Date.now();
      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify([
            dataforSeoOrganicTaskBase({
              keyword: query,
              location_code: location,
              language_code: input.profile.targetMarket.searchLanguage === "en" ? "en" : "he",
              device: "mobile",
              depth: 10,
            }),
          ]),
          signal: AbortSignal.timeout(DATAFORSEO_REQUEST_TIMEOUT_MS),
        });
        const durationMs = Date.now() - t0;
        const json = (await res.json()) as RawDataForSeoJson & { tasks?: { result?: { items?: SerpItem[] }[] }[] };
        const metaFromBody = readDataForSeoTaskMeta(json);
        if (!res.ok) {
          lastHttp = res.status;
          if (metaFromBody.apiStatusCode != null) {
            lastFailureReason = `api_${metaFromBody.apiStatusCode}`;
          }
          logDataForSeoServerEvent("public-profile-search", {
            checkId: input.checkId,
            endpoint: PUBLIC_SEARCH_ENDPOINT,
            durationMs,
            httpStatus: res.status,
            ...metaFromBody,
            failureReason: lastFailureReason ?? `http_${res.status}`,
            extra: { query: query.slice(0, 120) },
          });
          logPublicSearch(input.checkId, `http_${res.status} query=${JSON.stringify(query).slice(0, 80)}`);
          return { kind: "http_error", query, httpStatus: res.status };
        }
        const meta = readDataForSeoTaskMeta(json);
        if (!dataForSeoTaskHasResult(json)) {
          const failureReason = dataForSeoTaskFailureReason(meta);
          lastFailureReason = failureReason;
          logDataForSeoServerEvent("public-profile-search", {
            checkId: input.checkId,
            endpoint: PUBLIC_SEARCH_ENDPOINT,
            durationMs,
            httpStatus: res.status,
            ...meta,
            failureReason,
            extra: { query: query.slice(0, 120) },
          });
          logPublicSearch(input.checkId, `provider_${failureReason} query=${JSON.stringify(query).slice(0, 80)}`);
          return { kind: "provider_error", query, meta, failureReason };
        }
        const result = json.tasks![0]!.result![0]!;
        const items = result.items ?? [];
        logDataForSeoServerEvent("public-profile-search", {
          checkId: input.checkId,
          endpoint: PUBLIC_SEARCH_ENDPOINT,
          durationMs,
          httpStatus: res.status,
          ...meta,
          failureReason: null,
          extra: { query: query.slice(0, 120), itemCount: items.length },
        });
        return { kind: "ok", query, items };
      } catch (err) {
        const durationMs = Date.now() - t0;
        lastError = err instanceof Error ? err.name : "fetch_error";
        logDataForSeoServerEvent("public-profile-search", {
          checkId: input.checkId,
          endpoint: PUBLIC_SEARCH_ENDPOINT,
          durationMs,
          httpStatus: null,
          failureReason: lastError,
          extra: { query: query.slice(0, 120) },
        });
        logPublicSearch(input.checkId, `error ${lastError} query=${JSON.stringify(query).slice(0, 80)}`);
        return { kind: "transport_error", query, errorName: lastError };
      }
    }),
  );

  let answeredQueries = 0;
  let unresolvedLinks = 0;
  for (const response of responses) {
    if (response.kind !== "ok") continue;
    answeredQueries += 1;
    const { query } = response;
    for (const item of response.items) {
      if (!item.url) continue;
      const resolved = resolveSerpUrl(item.url);
      if (resolved.unresolved) {
        unresolvedLinks += 1;
        continue;
      }
      const normalized = resolved.url.split("#")[0]!.toLowerCase();
      if (seenUrls.has(normalized)) continue;
      seenUrls.add(normalized);
      if (urlOnBusinessDomain(resolved.url, input.profile.domain)) {
        continue;
      }
      const platform = classifyUrl(resolved.url);
      if (!platform) continue;
      const match = evaluatePublicPresenceMatch({
        url: resolved.url,
        title: item.title,
        profile: input.profile,
        siteLinkedProfileUrls: input.siteLinkedProfileUrls,
      });
      const webPlatform = input.locale === "en" ? "Web mention" : "אזכור ברשת";
      const platformLabel = platform === "Web" ? webPlatform : platform;
      const finding: PublicProfileFinding = {
        platform: platformLabel,
        url: resolved.url,
        status: match.verified ? "verified" : "needs_verification",
        presenceKind: match.verified ? "mention" : "unverified_match",
        sourceType: platform,
        resultTitle: item.title?.trim() || null,
        verifiedInPublicSearch: match.verified,
        linkedFromSite: false,
        evidence: presenceEvidenceText(
          {
            platform: platformLabel,
            url: resolved.url,
            status: match.verified ? "verified" : "needs_verification",
            presenceKind: match.verified ? "mention" : "unverified_match",
            evidence: item.title?.trim() ?? "",
          },
          input.locale,
        ),
      };
      if (platform === "Web") {
        if (match.verified) webMentions.push(finding);
        else possible.push(finding);
        continue;
      }
      if (match.verified) verified.push(finding);
      else possible.push(finding);
    }
  }

  if (answeredQueries === 0) {
    const providerTaskFailure = isProviderTaskFailure(lastFailureReason);
    const failedNote =
      input.locale === "en"
        ? lastHttp
          ? "Could not complete the public profile search right now. Links found on your website are still shown below."
          : lastError === "TimeoutError"
            ? "The public profile search timed out. Links found on your website are still shown below."
            : providerTaskFailure
              ? "The public profile search could not be completed. Links found on your website are still shown below."
              : "The public profile search did not return usable results. Links found on your website are still shown below."
        : lastHttp
          ? "חיפוש הפרופילים הציבורי לא הושלם כרגע. קישורים שנמצאו באתר מוצגים למטה."
          : lastError === "TimeoutError"
            ? "חיפוש הפרופילים הציבורי חרג מזמן ההמתנה. קישורים מהאתר מוצגים למטה."
            : providerTaskFailure
              ? "חיפוש הפרופילים הציבורי לא הושלם. קישורים מהאתר מוצגים למטה."
              : "חיפוש הפרופילים הציבורי לא החזיר תוצאות שמישות. קישורים מהאתר מוצגים למטה.";
    logPublicSearch(
      input.checkId,
      `no_results http=${lastHttp ?? "—"} err=${lastError ?? "—"} reason=${lastFailureReason ?? "—"}`,
    );
    return { ...empty, enabled: true, searchRan: false, note: failedNote };
  }

  const unresolvedNote =
    unresolvedLinks > 0
      ? input.locale === "en"
        ? ` ${unresolvedLinks} search result link(s) were redirects with no identifiable destination and were not used.`
        : ` ${unresolvedLinks} קישורים בתוצאות החיפוש היו הפניות שלא ניתן לזהות את יעדן, ולא נעשה בהם שימוש.`
      : "";
  const failedQueries: PublicProfileSearchQueryFailure[] = [];
  for (const response of responses) {
    if (response.kind === "ok") continue;
    if (response.kind === "provider_error") {
      failedQueries.push({
        query: response.query,
        failureReason: response.failureReason,
        taskStatusCode: response.meta.taskStatusCode,
      });
    } else if (response.kind === "http_error") {
      failedQueries.push({
        query: response.query,
        failureReason: `http_${response.httpStatus}`,
        taskStatusCode: null,
      });
    } else {
      failedQueries.push({
        query: response.query,
        failureReason: response.errorName,
        taskStatusCode: null,
      });
    }
  }

  const partial = answeredQueries > 0 && failedQueries.length > 0;
  const partialLead =
    partial && input.locale === "en"
      ? "The public profile search completed partially — one query did not return results. "
      : partial
        ? "חיפוש הפרופילים הציבורי הושלם באופן חלקי — שאילתה אחת לא החזירה תוצאות. "
        : "";

  const note =
    partialLead +
    (input.locale === "en"
      ? "Public profile search ran in addition to links found on the site."
      : "בוצע גם חיפוש ציבורי, בנוסף לקישורים מהאתר.") +
    unresolvedNote;

  logPublicSearch(
    input.checkId,
    `ok profiles=${verified.length} possible=${possible.length} web=${webMentions.length} queries=${answeredQueries} partial=${partial}`,
  );

  return {
    enabled: true,
    searchRan: true,
    partial,
    queriesSucceeded: answeredQueries,
    queriesTotal: queries.length,
    failedQueries,
    note: `${note} ${input.locale === "en" ? `Profiles: ${verified.length}, possible: ${possible.length}, web mentions: ${webMentions.length}.` : `פרופילים: ${verified.length}, אפשריים: ${possible.length}, אזכורי רשת: ${webMentions.length}.`}`,
    findings: dedupeByUrl(verified),
    possibleMatches: dedupeByUrl(possible),
    externalWebMentions: dedupeByUrl(webMentions),
  };
}

export type ProfilePresenceCounts = {
  linkedFromSite: number;
  verifiedPublicMentions: number;
  possibleMatches: number;
  externalWebMentions: number;
};

function isDuplicateOfSiteLink(row: PublicProfileFinding, fromSite: readonly PublicProfileFinding[]): boolean {
  if (!row.url) return false;
  const siteLinked = fromSite.filter((p) => p.url && p.status !== "not_found");
  const rowKey = presenceProfileKey(row.url, row.platform);
  const rowNorm = normalizePresenceUrl(row.url);
  for (const site of siteLinked) {
    if (!site.url) continue;
    if (rowNorm && normalizePresenceUrl(site.url) === rowNorm) return true;
    const siteKey = presenceProfileKey(site.url, site.platform);
    if (rowKey && siteKey && rowKey === siteKey) return true;
  }
  return false;
}

export function mergeProfileFindings(
  fromSite: PublicProfileFinding[],
  fromSearch: PublicProfileSearchResult,
): {
  profiles: PublicProfileFinding[];
  possibleProfileMatches: PublicProfileFinding[];
  externalWebMentions: PublicProfileFinding[];
  note: string;
  counts: ProfilePresenceCounts;
} {
  const siteLinked = fromSite.filter((p) => p.url && p.status !== "not_found");
  const searchVerified = dedupeByUrl(fromSearch.findings.filter((row) => !isDuplicateOfSiteLink(row, fromSite)));
  const possibleProfileMatches = dedupeByUrl(
    fromSearch.possibleMatches.filter((row) => !isDuplicateOfSiteLink(row, fromSite)),
  );
  const webMentions = dedupeByUrl(
    fromSearch.externalWebMentions.filter((row) => !isDuplicateOfSiteLink(row, fromSite)),
  );
  const profiles = mergePresenceFindings([...fromSite, ...searchVerified]);
  const counts: ProfilePresenceCounts = {
    linkedFromSite: profiles.filter((p) => p.linkedFromSite && p.url).length,
    verifiedPublicMentions: profiles.filter((p) => p.verifiedInPublicSearch).length,
    possibleMatches: possibleProfileMatches.length,
    externalWebMentions: webMentions.length,
  };
  return { profiles, possibleProfileMatches, externalWebMentions: webMentions, note: fromSearch.note, counts };
}
