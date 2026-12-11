import type { PageSpeedStrategy } from "./pagespeed-insights-data";
import { normalizePageSpeedTargetUrl } from "./validate-url";

type LighthouseCategory = { score?: number | null };

function scoreFromCategory(category: LighthouseCategory | undefined): number | null {
  if (!category || category.score == null || !Number.isFinite(category.score)) return null;
  return Math.round(category.score * 100);
}

export type PageSpeedRunResult =
  | {
      ok: true;
      url: string;
      finalUrl: string;
      strategy: PageSpeedStrategy;
      scores: {
        performance: number | null;
        accessibility: number | null;
        bestPractices: number | null;
        seo: number | null;
      };
      checkedAt: string;
      fieldDataAvailable: boolean;
      labDataAvailable: boolean;
    }
  | { ok: false; code: "missing_key" | "invalid_url" | "upstream_error" | "no_performance_score" };

/** Internal PSI call — caller enforces quota policy (public vs professional). */
export async function runPageSpeedInsights(
  rawUrl: string,
  strategy: PageSpeedStrategy,
): Promise<PageSpeedRunResult> {
  const apiKey = process.env.PAGESPEED_API_KEY?.trim();
  if (!apiKey) return { ok: false, code: "missing_key" };

  const targetUrl = normalizePageSpeedTargetUrl(rawUrl);
  if (!targetUrl) return { ok: false, code: "invalid_url" };

  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", targetUrl);
  endpoint.searchParams.set("strategy", strategy);
  endpoint.searchParams.set("key", apiKey);
  for (const category of ["performance", "accessibility", "best-practices", "seo"] as const) {
    endpoint.searchParams.append("category", category);
  }

  let upstream: Response;
  try {
    upstream = await fetch(endpoint.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(55_000),
    });
  } catch {
    return { ok: false, code: "upstream_error" };
  }

  let data: {
    error?: { message?: string };
    lighthouseResult?: {
      categories?: Record<string, LighthouseCategory>;
      finalUrl?: string;
    };
    loadingExperience?: { metrics?: Record<string, unknown> };
  };

  try {
    data = (await upstream.json()) as typeof data;
  } catch {
    return { ok: false, code: "upstream_error" };
  }

  if (!upstream.ok || data.error) return { ok: false, code: "upstream_error" };

  const categories = data.lighthouseResult?.categories ?? {};
  const scores = {
    performance: scoreFromCategory(categories.performance),
    accessibility: scoreFromCategory(categories.accessibility),
    bestPractices: scoreFromCategory(categories["best-practices"]),
    seo: scoreFromCategory(categories.seo),
  };

  return {
    ok: true,
    url: targetUrl,
    finalUrl: data.lighthouseResult?.finalUrl ?? targetUrl,
    strategy,
    scores,
    checkedAt: new Date().toISOString(),
    fieldDataAvailable: Boolean(data.loadingExperience?.metrics),
    labDataAvailable: scores.performance != null,
  };
}