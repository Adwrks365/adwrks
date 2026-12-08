import { notifyVisibilityAdmin } from "./visibility-admin-alert";
import {
  markVisibilityChargeUncertain,
  reconcileProviderCredits,
  reserveVisibilitySpend,
  storeVisibilityCache,
  visibilityCacheKey,
  visibilityCreditReserve,
} from "./visibility-budget";
import {
  mergeScrapingdogPages,
  scrapingdogAsyncAiLink,
  scrapingdogDestinations,
  scrapingdogHasNextPage,
  visibilityRowFromScrapingdog,
  type ScrapingdogAiOverview,
  type ScrapingdogGoogleJson,
} from "./scrapingdog-parse";
import {
  SCRAPINGDOG_CREDITS_PER_QUERY,
  SCRAPINGDOG_TIMEOUT_MS,
  scrapingdogSearchParams,
  scrapingdogSearchTarget,
  type ScrapingdogSearchTarget,
} from "./scrapingdog-request";
import type { VisibilityRow } from "./types";

const GOOGLE_URL = "https://api.scrapingdog.com/google/";
const ACCOUNT_URL = "https://api.scrapingdog.com/account";

export type ScrapingdogQueryResult = {
  row: VisibilityRow;
  httpStatus: number;
};

function creditsFromAccount(json: Record<string, unknown>): number | null {
  if (typeof json.credits === "number") return json.credits;
  if (typeof json.remaining_credits === "number") return json.remaining_credits;
  const limit = json.requestLimit ?? json.request_limit;
  const used = json.requestUsed ?? json.request_used;
  if (typeof limit === "number" && typeof used === "number") return Math.max(0, limit - used);
  return null;
}

export async function readScrapingdogCredits(apiKey: string): Promise<number | null> {
  const url = new URL(ACCOUNT_URL);
  url.searchParams.set("api_key", apiKey);
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000), cache: "no-store" });
  if (!res.ok) return null;
  const json = (await res.json()) as Record<string, unknown>;
  return creditsFromAccount(json);
}

export function scrapingdogCreditsCoverReserve(credits: number | null): boolean {
  return typeof credits === "number" && credits > visibilityCreditReserve();
}

async function fetchGoogle(params: URLSearchParams): Promise<{ httpStatus: number; json: ScrapingdogGoogleJson }> {
  const res = await fetch(`${GOOGLE_URL}?${params}`, {
    signal: AbortSignal.timeout(SCRAPINGDOG_TIMEOUT_MS),
    cache: "no-store",
  });
  let json: ScrapingdogGoogleJson = {};
  try {
    json = (await res.json()) as ScrapingdogGoogleJson;
  } catch {
    json = { message: "invalid_json" };
  }
  return { httpStatus: res.status, json };
}

function failureRow(query: string, code: string, locationCode: number, language: string, device: "mobile" | "desktop"): VisibilityRow {
  return {
    query,
    organicPosition: null,
    organicUrl: null,
    organicPageLabel: null,
    organicPageNumber: null,
    aiStatus: "unverified",
    organicDepthChecked: 0,
    aiCitationUrl: null,
    partialError: code,
    providerTrace: {
      taskId: null,
      keyword: query,
      locationCode,
      languageCode: language,
      device,
      checkUrl: null,
      topOrganic: [],
      resolveGotoUrls: true,
    },
  };
}

async function uncertainAfterProviderCall(input: {
  apiKey: string;
  pageCost: number;
  cacheKey: string;
  note: string;
  balanceBefore: number | null;
}): Promise<void> {
  let balanceAfter: number | null = null;
  try {
    balanceAfter = await readScrapingdogCredits(input.apiKey);
  } catch {
    balanceAfter = null;
  }
  if (typeof input.balanceBefore === "number" && typeof balanceAfter === "number") {
    await reconcileProviderCredits({
      balanceBefore: input.balanceBefore,
      balanceAfter,
      attemptedCredits: input.pageCost,
      cacheKey: input.cacheKey,
    });
    return;
  }
  await markVisibilityChargeUncertain({
    credits: input.pageCost,
    cacheKey: input.cacheKey,
    note: input.note,
  });
  notifyVisibilityAdmin({ scope: "scrapingdog", reason: "provider_charge_uncertain" });
}

export async function fetchScrapingdogQuery(input: {
  query: string;
  apiKey: string;
  target: ScrapingdogSearchTarget;
  domain: string;
  homeUrl: string;
  serviceUrl?: string | null;
  locationCode: number;
  language: string;
  device: "mobile" | "desktop";
  maxPages?: 1 | 2;
}): Promise<ScrapingdogQueryResult> {
  const pageCost = Number.isFinite(SCRAPINGDOG_CREDITS_PER_QUERY) ? Math.max(1, SCRAPINGDOG_CREDITS_PER_QUERY) : 10;
  const maxPages = input.maxPages ?? 2;
  const cacheKey = visibilityCacheKey({
    provider: "scrapingdog",
    query: input.query,
    country: input.target.country,
    location: input.target.location,
    language: input.target.language,
    mode: input.target.searchMode,
    domain: input.domain,
    pages: String(maxPages),
  });
  const gate = await reserveVisibilitySpend({ credits: pageCost, cacheKey });
  if (!gate.ok) {
    if (gate.reason === "credit_cap") {
      notifyVisibilityAdmin({ scope: "scrapingdog", reason: "credit_cap" });
    }
    return {
      httpStatus: 0,
      row: failureRow(input.query, gate.reason, input.locationCode, input.language, input.device),
    };
  }
  if (gate.cached && typeof gate.cached === "object") {
    return { httpStatus: 200, row: gate.cached as VisibilityRow };
  }

  const balanceBefore = gate.charged ? await readScrapingdogCredits(input.apiKey) : null;

  let first: { httpStatus: number; json: ScrapingdogGoogleJson };
  try {
    first = await fetchGoogle(
      scrapingdogSearchParams({ query: input.query, apiKey: input.apiKey, target: input.target, page: 0 }),
    );
  } catch {
    if (gate.charged) {
      await uncertainAfterProviderCall({
        apiKey: input.apiKey,
        pageCost,
        cacheKey,
        note: "network_or_timeout_page0",
        balanceBefore,
      });
    }
    notifyVisibilityAdmin({ scope: "scrapingdog", reason: "provider_timeout" });
    return {
      httpStatus: 0,
      row: failureRow(input.query, "provider_charge_uncertain", input.locationCode, input.language, input.device),
    };
  }
  if (first.httpStatus === 402 || /credit|balance/i.test(first.json.message ?? "")) {
    if (gate.charged) {
      await uncertainAfterProviderCall({
        apiKey: input.apiKey,
        pageCost,
        cacheKey,
        note: "http_402_or_balance_message",
        balanceBefore,
      });
    }
    notifyVisibilityAdmin({ scope: "scrapingdog", reason: "provider_insufficient_balance", httpStatus: first.httpStatus });
    return {
      httpStatus: first.httpStatus,
      row: failureRow(input.query, "provider_insufficient_balance", input.locationCode, input.language, input.device),
    };
  }
  if (first.httpStatus !== 200) {
    if (gate.charged) {
      await uncertainAfterProviderCall({
        apiKey: input.apiKey,
        pageCost,
        cacheKey,
        note: `http_${first.httpStatus}`,
        balanceBefore,
      });
    }
    notifyVisibilityAdmin({ scope: "scrapingdog", reason: "provider_error", httpStatus: first.httpStatus });
    return {
      httpStatus: first.httpStatus,
      row: failureRow(
        input.query,
        first.httpStatus === 400 ? "provider_request_rejected" : "provider_charge_uncertain",
        input.locationCode,
        input.language,
        input.device,
      ),
    };
  }

  const pages = [first.json];
  const needSecond =
    maxPages > 1 && (first.json.organic_results?.length ?? 0) < 20 && scrapingdogHasNextPage(first.json);
  if (needSecond) {
    const secondKey = visibilityCacheKey({ parent: cacheKey, page: "1" });
    const secondGate = await reserveVisibilitySpend({ credits: pageCost, cacheKey: secondKey });
    if (!secondGate.ok) {
      notifyVisibilityAdmin({ scope: "scrapingdog", reason: "credit_cap_partial_depth" });
    } else if (!secondGate.cached) {
      const secondBalanceBefore = secondGate.charged ? await readScrapingdogCredits(input.apiKey) : null;
      try {
        const second = await fetchGoogle(
          scrapingdogSearchParams({ query: input.query, apiKey: input.apiKey, target: input.target, page: 1 }),
        );
        if (second.httpStatus === 200) pages.push(second.json);
        else if (secondGate.charged) {
          await uncertainAfterProviderCall({
            apiKey: input.apiKey,
            pageCost,
            cacheKey: secondKey,
            note: `page1_http_${second.httpStatus}`,
            balanceBefore: secondBalanceBefore,
          });
        }
      } catch {
        if (secondGate.charged) {
          await uncertainAfterProviderCall({
            apiKey: input.apiKey,
            pageCost,
            cacheKey: secondKey,
            note: "page1_network_or_timeout",
            balanceBefore: secondBalanceBefore,
          });
        }
      }
    }
  }

  let json = mergeScrapingdogPages(pages);
  const asyncLink = scrapingdogAsyncAiLink(json);
  if (asyncLink) {
    const aiKey = visibilityCacheKey({ parent: cacheKey, ai: "1" });
    const followGate = await reserveVisibilitySpend({ credits: pageCost, cacheKey: aiKey });
    if (followGate.ok && !followGate.cached) {
      const followBalanceBefore = followGate.charged ? await readScrapingdogCredits(input.apiKey) : null;
      try {
        const follow = await fetch(asyncLink, { signal: AbortSignal.timeout(SCRAPINGDOG_TIMEOUT_MS), cache: "no-store" });
        if (!follow.ok) {
          if (followGate.charged) {
            await uncertainAfterProviderCall({
              apiKey: input.apiKey,
              pageCost,
              cacheKey: aiKey,
              note: `ai_follow_http_${follow.status}`,
              balanceBefore: followBalanceBefore,
            });
          }
        } else {
          const followed = (await follow.json()) as ScrapingdogGoogleJson & ScrapingdogAiOverview;
          const overview: ScrapingdogGoogleJson["ai_overview"] =
            followed.ai_overview ?? (followed.text_blocks || followed.references ? followed : json.ai_overview);
          json = { ...json, ai_overview: overview };
        }
      } catch {
        if (followGate.charged) {
          await uncertainAfterProviderCall({
            apiKey: input.apiKey,
            pageCost,
            cacheKey: aiKey,
            note: "ai_follow_network_or_timeout",
            balanceBefore: followBalanceBefore,
          });
        }
      }
    }
  }

  const row = visibilityRowFromScrapingdog({
    query: input.query,
    json,
    domain: input.domain,
    homeUrl: input.homeUrl,
    serviceUrl: input.serviceUrl,
    locationCode: input.locationCode,
    language: input.language,
    device: input.device,
  });
  await storeVisibilityCache(cacheKey, row);
  return { httpStatus: 200, row };
}

export async function fetchScrapingdogVisibility(input: {
  queries: string[];
  locationCode: number;
  language: string;
  device: "mobile" | "desktop";
  countryCode: string;
  domain: string;
  homeUrl: string;
  serviceUrl?: string | null;
}): Promise<{ rows: VisibilityRow[]; partial: boolean } | null> {
  const apiKey = process.env.SCRAPINGDOG_API_KEY?.trim();
  if (!apiKey) return null;
  const target = scrapingdogSearchTarget({
    countryCode: input.countryCode,
    locationCode: input.locationCode,
    language: input.language,
    device: input.device,
  });
  const results = await Promise.all(
    input.queries.map((query) =>
      fetchScrapingdogQuery({
        query,
        apiKey,
        target,
        domain: input.domain,
        homeUrl: input.homeUrl,
        serviceUrl: input.serviceUrl,
        locationCode: input.locationCode,
        language: input.language,
        device: input.device,
      }).catch(() => ({
        httpStatus: 0,
        row: failureRow(query, "provider_charge_uncertain", input.locationCode, input.language, input.device),
      })),
    ),
  );
  const rows = results.map((result) => result.row);
  const anyUsable = rows.some(
    (row) =>
      row.organicDepthChecked > 0 ||
      row.aiStatus === "not_shown" ||
      row.aiStatus === "shown_site_cited" ||
      row.aiStatus === "shown_site_not_cited",
  );
  if (!anyUsable) return null;
  return { rows, partial: rows.some((row) => Boolean(row.partialError)) };
}

export { scrapingdogDestinations };