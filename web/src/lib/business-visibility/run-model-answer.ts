import { dedupeCitations } from "./citation-label";
import {
  brandFactsAlignWithProfile,
  classifyAnswerSignals,
  collectCitationsFromText,
} from "./ai-answer-classify";
import type { PlannedAiQuery } from "./build-ai-queries";
import { webSearchUserLocation } from "./build-ai-queries";
import type { SearchLocationSelection } from "@/lib/search-visibility/provider-search-location";
import type { AiCitation, AiQueryResult, BusinessProfile } from "./types";
import { visibilityCacheKey } from "@/lib/search-visibility/visibility-budget";
import {
  openAiUsageMicrosFromResponse,
  withOpenAiVisibilityBudget,
} from "@/lib/search-visibility/visibility-openai-spend";

function brandRecognitionMention(
  text: string,
  domain: string,
  businessName: string | null,
  officialSiteCited: boolean,
  factsOk: boolean | null,
): boolean {
  if (!officialSiteCited && factsOk === false) return false;
  const { businessMentioned } = classifyAnswerSignals({
    text,
    domain,
    businessName,
    kind: "brand_recognition",
    locale: "he",
    officialSiteCited,
    apiCitations: [],
  });
  if (officialSiteCited) return true;
  if (!businessName?.trim() || !businessMentioned) return false;
  let stripped = text;
  const esc = businessName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  stripped = stripped.replace(new RegExp(esc, "gi"), "").trim();
  if (stripped.length < 40) return false;
  return factsOk === true || /שירות|מחיר|אזור|תחום|service|pricing|located|specializ/i.test(stripped);
}

function parseAnswer(
  text: string,
  domain: string,
  businessName: string | null,
  apiCitations: AiCitation[],
  kind: PlannedAiQuery["kind"],
  locale: "he" | "en",
  profile?: Pick<BusinessProfile, "offerings" | "serviceAreas" | "targetMarket">,
): {
  businessMentioned: boolean;
  businessRecommended: boolean;
  businessListed: boolean;
  officialSiteCited: boolean;
  citations: AiCitation[];
  verdictReason: string;
  mentionEvidence: string | null;
} {
  const { citations, officialSiteCited } = collectCitationsFromText(text, domain, apiCitations);
  const signals = classifyAnswerSignals({
    text,
    domain,
    businessName,
    kind,
    locale,
    officialSiteCited,
    apiCitations: dedupeCitations(citations),
    expectedCountryLabel: profile?.targetMarket.countryLabel ?? null,
  });
  let businessMentioned = signals.businessMentioned;
  let mentionEvidence = signals.mentionEvidence;
  let verdictReason = signals.verdictReason;
  if (kind === "brand_recognition" && profile) {
    const facts = brandFactsAlignWithProfile(text, profile);
    businessMentioned = brandRecognitionMention(text, domain, businessName, officialSiteCited, facts);
    if (businessMentioned && !officialSiteCited && !mentionEvidence) {
      businessMentioned = false;
      verdictReason =
        locale === "en"
          ? "Could not verify the business from the answer text."
          : "לא ניתן היה לאמת את העסק מתוך ניסוח התשובה.";
    }
  } else if (businessMentioned && !officialSiteCited && !mentionEvidence) {
    businessMentioned = false;
  }
  const businessRecommended =
    signals.businessRecommended && (businessMentioned || signals.officialSiteCited)
      ? signals.businessRecommended
      : false;
  return {
    businessMentioned,
    businessRecommended,
    businessListed: signals.businessListed,
    officialSiteCited: signals.officialSiteCited,
    citations: dedupeCitations(citations),
    verdictReason,
    mentionEvidence: businessMentioned || officialSiteCited ? mentionEvidence : null,
  };
}

function responseWebSearchState(data: { output?: Array<{ type?: string; status?: string }> }): {
  used: boolean;
  completed: boolean;
} {
  for (const item of data.output ?? []) {
    const t = (item.type ?? "").toLowerCase();
    if (!t.includes("web_search")) continue;
    const status = (item.status ?? "completed").toLowerCase();
    const completed = status === "completed" || status === "success" || status === "ok";
    return { used: true, completed };
  }
  return { used: false, completed: false };
}

async function askOpenAi(input: {
  query: string;
  withWebSearch: boolean;
  userLocation?: ReturnType<typeof webSearchUserLocation>;
}): Promise<{
  text: string | null;
  citations: AiCitation[];
  error?: string;
  webSearchUsed: boolean;
  webSearchCompleted: boolean;
}> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    return { text: null, citations: [], error: "missing_api_key", webSearchUsed: false, webSearchCompleted: false };
  }

  const body: Record<string, unknown> = {
    model: process.env.OPENAI_VISIBILITY_MODEL?.trim() || "gpt-4.1-mini",
    input: input.query,
  };
  if (input.withWebSearch) {
    body.tools = [
      {
        type: "web_search_preview",
        ...(input.userLocation ? { user_location: input.userLocation } : {}),
      },
    ];
  }

  const cacheKey = visibilityCacheKey({
    provider: "openai",
    kind: "responses",
    q: input.query,
    web: input.withWebSearch ? "1" : "0",
  });

  const gated = await withOpenAiVisibilityBudget({
    cacheKey,
    withWebSearch: input.withWebSearch,
    run: async () => {
      const res = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(60_000),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        console.info(
          "[openai-visibility]",
          JSON.stringify({
            stage: "http",
            status: res.status,
            bodyHead: errBody.slice(0, 120),
            web: input.withWebSearch,
          }),
        );
        return {
          value: {
            text: null as string | null,
            citations: [] as AiCitation[],
            error: `http_${res.status}`,
            webSearchUsed: false,
            webSearchCompleted: false,
          },
          usageMicros: 0,
        };
      }

      const data = (await res.json()) as {
        output_text?: string;
        usage?: { input_tokens?: number; output_tokens?: number };
        output?: Array<{
          type?: string;
          content?: Array<{
            type?: string;
            text?: string;
            annotations?: Array<{ type?: string; url?: string; title?: string }>;
          }>;
        }>;
      };
      const usageMicros = openAiUsageMicrosFromResponse(data);
      const search = responseWebSearchState(data);
      const webSearchUsed = input.withWebSearch && search.used;
      const webSearchCompleted = input.withWebSearch && search.used && search.completed;

      const citations: AiCitation[] = [];
      const seen = new Set<string>();
      for (const item of data.output ?? []) {
        for (const part of item.content ?? []) {
          for (const ann of part.annotations ?? []) {
            if (ann.type !== "url_citation" || !ann.url) continue;
            if (seen.has(ann.url)) continue;
            seen.add(ann.url);
            let title = ann.title?.trim() || "";
            if (!title) {
              try {
                title = new URL(ann.url).hostname.replace(/^www\./, "");
              } catch {
                title = ann.url;
              }
            }
            citations.push({ title, url: ann.url });
          }
        }
      }

      let text: string | null = null;
      if (data.output_text?.trim()) text = data.output_text.trim();
      else {
        for (const item of data.output ?? []) {
          for (const part of item.content ?? []) {
            if (part.type === "output_text" && part.text?.trim()) {
              text = part.text.trim();
              break;
            }
          }
          if (text) break;
        }
      }

      return {
        value: {
          text,
          citations,
          error: text ? undefined : "empty_response",
          webSearchUsed,
          webSearchCompleted,
        },
        usageMicros,
      };
    },
  });

  if (!gated.ok) {
    console.info(
      "[openai-visibility]",
      JSON.stringify({ stage: "budget_gate", reason: gated.reason, web: input.withWebSearch }),
    );
    return {
      text: null,
      citations: [],
      error: gated.reason,
      webSearchUsed: false,
      webSearchCompleted: false,
    };
  }

  return gated.value;
}

export async function runModelAnswers(input: {
  domain: string;
  businessName: string | null;
  queries: PlannedAiQuery[];
  locale?: "he" | "en";
  profile?: BusinessProfile;
  searchLocation?: SearchLocationSelection;
}): Promise<AiQueryResult[]> {
  const now = new Date().toISOString();
  const locale = input.locale ?? "he";

  return Promise.all(input.queries.map(async (q): Promise<AiQueryResult> => {
    const withWebSearch =
      q.kind === "discovery_problem" ||
      q.kind === "discovery_commercial" ||
      q.kind === "brand_recognition";
    const userLocation = input.profile
      ? webSearchUserLocation(input.profile as BusinessProfile, input.searchLocation)
      : undefined;
    const { text, citations: apiCitations, error, webSearchUsed, webSearchCompleted } = await askOpenAi({
      query: q.query,
      withWebSearch,
      userLocation,
    }).catch((err: unknown) => ({
      text: null,
      citations: [],
      error: err instanceof Error && err.name === "TimeoutError" ? "provider_timeout" : "provider_error",
      webSearchUsed: false,
      webSearchCompleted: false,
    }));

    if (!text) {
      return {
        id: q.id,
        kind: q.kind,
        query: q.query,
        provider: "openai",
        checkedAt: now,
        verdict: "unverified",
        businessMentioned: null,
        businessRecommended: null,
        businessListed: null,
        officialSiteCited: null,
        summary:
          error === "missing_api_key"
            ? locale === "en"
              ? "AI check is not configured in this environment."
              : "בדיקת AI לא מוגדרת בסביבה זו."
            : error === "provider_budget_cap" || error === "invalid_budget"
              ? locale === "en"
                ? "Daily AI budget cap reached for this environment."
                : "מכסת תקציב AI היומית בסביבה זו נוצלה."
              : error?.startsWith("http_")
                ? locale === "en"
                  ? "AI provider returned an error."
                  : "ספק ה-AI החזיר שגיאה."
                : locale === "en"
                  ? "No result from provider."
                  : "לא התקבלה תוצאה מהספק.",
        citations: [],
        rawError: error ?? "provider_error",
        webSearchUsed,
        webSearchCompleted,
        verdictReason:
          locale === "en"
            ? withWebSearch
              ? "Web search was requested but no answer was returned."
              : "No answer was returned."
            : withWebSearch
              ? "בוצעה בקשה לחיפוש ברשת אך לא התקבלה תשובה."
              : "לא התקבלה תשובה.",
      };
    }

    const parsed = parseAnswer(text, input.domain, input.businessName, apiCitations, q.kind, locale, input.profile);
    let verdict: AiQueryResult["verdict"] = "unverified";
    if (q.kind === "brand_recognition") {
      verdict = parsed.businessMentioned
        ? parsed.officialSiteCited
          ? "site_cited"
          : "mentioned"
        : "competitor_cited";
      if (webSearchCompleted !== true && q.kind === "brand_recognition") verdict = "unverified";
    } else if (parsed.officialSiteCited && (parsed.businessRecommended || parsed.businessMentioned)) {
      verdict = "site_cited";
    } else if (parsed.businessRecommended) verdict = "mentioned";
    else if (parsed.officialSiteCited) verdict = "site_cited";
    else if (parsed.businessMentioned) verdict = "mentioned";
    else verdict = "competitor_cited";

    let businessMentioned: boolean | null = parsed.businessMentioned;
    let businessRecommended: boolean | null = parsed.businessRecommended;
    if (withWebSearch && webSearchCompleted !== true) {
      verdict = "unverified";
      businessMentioned = null;
      businessRecommended = null;
    }

    return {
      id: q.id,
      kind: q.kind,
      query: q.query,
      provider: "openai",
      checkedAt: now,
      verdict,
      businessMentioned,
      businessRecommended,
      businessListed: parsed.businessListed,
      officialSiteCited: parsed.officialSiteCited,
      summary: text,
      citations: parsed.citations.slice(0, 8),
      webSearchUsed,
      webSearchCompleted,
      verdictReason: parsed.verdictReason,
      mentionEvidence: parsed.mentionEvidence,
    };
  }));
}