import type { BusinessVisibilityLocale, DomainAuthorityReport } from "./types";

const BACKLINKS_LIST_URL = "https://api.dataforseo.com/v3/backlinks/backlinks/live";
const SAMPLE_LIMIT = 5;

export type RawBacklinksListResponse = {
  status_code?: number;
  tasks?: {
    status_code?: number;
    status_message?: string;
    result?: {
      items?: {
        url_from?: string;
        url_to?: string;
        dofollow?: boolean;
      }[];
    }[];
  }[];
};

const DATAFORSEO_TASK_OK = 20000;

export function parseBacklinksSample(
  json: RawBacklinksListResponse,
): DomainAuthorityReport["sampleLinks"] {
  if (json.status_code != null && json.status_code !== DATAFORSEO_TASK_OK) return [];
  const task = json.tasks?.[0];
  if (!task || (task.status_code != null && task.status_code !== DATAFORSEO_TASK_OK)) return [];
  const items = task.result?.[0]?.items ?? [];
  const out: NonNullable<DomainAuthorityReport["sampleLinks"]> = [];
  for (const item of items) {
    if (!item.url_from || !item.url_to) continue;
    out.push({
      source: item.url_from,
      target: item.url_to,
      dofollow: item.dofollow === true,
    });
    if (out.length >= SAMPLE_LIMIT) break;
  }
  return out;
}

export async function fetchLiveBacklinksSample(input: {
  domain: string;
  login: string;
  password: string;
}): Promise<DomainAuthorityReport["sampleLinks"]> {
  const target = input.domain.replace(/^www\./i, "");
  try {
    const res = await fetch(BACKLINKS_LIST_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${input.login}:${input.password}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        {
          target,
          limit: SAMPLE_LIMIT,
          order_by: ["rank,desc"],
          include_subdomains: true,
          mode: "as_is",
        },
      ]),
      signal: AbortSignal.timeout(45_000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as RawBacklinksListResponse;
    return parseBacklinksSample(json);
  } catch {
    return [];
  }
}

export function mockBacklinksSample(domain: string, locale: BusinessVisibilityLocale): DomainAuthorityReport["sampleLinks"] {
  const bare = domain.replace(/^www\./i, "");
  const home = `https://www.${bare}/`;
  return [
    {
      source: locale === "en" ? "https://local-directory.example/listings" : "https://www.dapar.example/business",
      target: home,
      dofollow: true,
    },
    {
      source: "https://news.example/article/profile",
      target: `${home}about/`,
      dofollow: true,
    },
    {
      source: "https://partner.example/partners",
      target: home,
      dofollow: false,
    },
  ];
}