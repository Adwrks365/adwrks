import { dedupeCitations } from "./citation-label";
import { businessMentionAliases, textMentionsBusiness } from "./mention-aliases";
import type { PlannedAiQuery } from "./build-ai-queries";
import type { AiCitation, AiQueryResult } from "./types";
import { resolveSerpUrl } from "@/lib/search-visibility/goto-url";

/** Redirect links whose destination can't be read are neither shown nor counted as a citation. */
function citationTarget(raw: string): string | null {
  const resolved = resolveSerpUrl(raw.replace(/[.,;]+$/, ""));
  return resolved.unresolved ? null : resolved.url;
}

function domainInText(text: string, domain: string): boolean {
  const bare = domain.replace(/^www\./, "");
  return new RegExp(bare.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(text);
}

function urlOnDomain(url: string, domain: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
    const bare = domain.replace(/^www\./i, "").toLowerCase();
    return host === bare || host.endsWith(`.${bare}`);
  } catch {
    return false;
  }
}

function nameInText(text: string, businessName: string | null, domain: string): boolean {
  return textMentionsBusiness(text, businessMentionAliases(businessName, domain));
}

function extractCitationsFromResponse(data: {
  output?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
      annotations?: Array<{ type?: string; url?: string; title?: string }>;
    }>;
  }>;
}): AiCitation[] {
  const citations: AiCitation[] = [];
  const seen = new Set<string>();
  for (const item of data.output ?? []) {
    for (const part of item.content ?? []) {
      for (const ann of part.annotations ?? []) {
        if (ann.type !== "url_citation" || !ann.url) continue;
        const url = citationTarget(ann.url);
        if (!url || seen.has(url)) continue;
        seen.add(url);
        let title = ann.title?.trim() || "";
        if (!title) {
          try {
            title = new URL(url).hostname.replace(/^www\./, "");
          } catch {
            title = url;
          }
        }
        citations.push({ title, url });
      }
    }
  }
  return citations;
}

function brandRecognitionMention(
  text: string,
  domain: string,
  businessName: string | null,
  officialSiteCited: boolean,
): boolean {
  if (officialSiteCited || domainInText(text, domain)) return true;
  if (!businessName?.trim()) return false;
  const aliases = businessMentionAliases(businessName, domain);
  let stripped = text;
  for (const alias of aliases) {
    stripped = stripped.replace(new RegExp(alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "");
  }
  stripped = stripped.trim();
  if (stripped.length < 40) return false;
  return /שירות|מחיר|אזור|תחום|service|pricing|located|specializ/i.test(stripped);
}

function parseAnswer(
  text: string,
  domain: string,
  businessName: string | null,
  apiCitations: AiCitation[],
  kind?: PlannedAiQuery["kind"],
): {
  businessMentioned: boolean;
  officialSiteCited: boolean;
  citations: AiCitation[];
} {
  let businessMentioned = domainInText(text, domain) || nameInText(text, businessName, domain);
  const urlRe = /https?:\/\/[^\s)\]"']+/gi;
  const citations: AiCitation[] = [...apiCitations];
  const seen = new Set(citations.map((c) => c.url));
  let officialSiteCited = citations.some((c) => urlOnDomain(c.url, domain));
  for (const match of text.matchAll(/\[([^\]\n]{2,160})\]\((https?:\/\/[^)\s]+)\)/g)) {
    const url = citationTarget(match[2]!);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    if (urlOnDomain(url, domain)) officialSiteCited = true;
    citations.push({ title: match[1]!.trim(), url });
  }
  for (const match of text.matchAll(urlRe)) {
    const url = citationTarget(match[0]!);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");
      if (urlOnDomain(url, domain)) officialSiteCited = true;
      citations.push({ title: host || url, url });
    } catch {
      /* skip */
    }
  }
  if (kind === "brand_recognition") {
    businessMentioned = brandRecognitionMention(text, domain, businessName, officialSiteCited);
  }
  return { businessMentioned, officialSiteCited, citations: dedupeCitations(citations) };
}

async function askOpenAi(input: {
  query: string;
  withWebSearch: boolean;
}): Promise<{ text: string | null; citations: AiCitation[]; error?: string }> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return { text: null, citations: [], error: "missing_api_key" };

  const body: Record<string, unknown> = {
    model: process.env.OPENAI_VISIBILITY_MODEL?.trim() || "gpt-4.1-mini",
    input: input.query,
  };
  if (input.withWebSearch) {
    body.tools = [{ type: "web_search_preview" }];
  }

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
    return { text: null, citations: [], error: `http_${res.status}` };
  }

  const data = (await res.json()) as {
    output_text?: string;
    output?: Array<{
      type?: string;
      content?: Array<{
        type?: string;
        text?: string;
        annotations?: Array<{ type?: string; url?: string; title?: string }>;
      }>;
    }>;
  };

  const citations = extractCitationsFromResponse(data);
  if (data.output_text?.trim()) {
    return { text: data.output_text.trim(), citations };
  }
  for (const item of data.output ?? []) {
    for (const part of item.content ?? []) {
      if (part.type === "output_text" && part.text?.trim()) {
        return { text: part.text.trim(), citations };
      }
    }
  }
  return { text: null, citations, error: "empty_response" };
}

export async function runModelAnswers(input: {
  domain: string;
  businessName: string | null;
  queries: PlannedAiQuery[];
}): Promise<AiQueryResult[]> {
  const now = new Date().toISOString();

  return Promise.all(input.queries.map(async (q): Promise<AiQueryResult> => {
    const withWebSearch = q.kind === "discovery_problem" || q.kind === "discovery_commercial";
    const { text, citations: apiCitations, error } = await askOpenAi({
      query: q.query,
      withWebSearch,
    }).catch((error: unknown) => ({
      text: null,
      citations: [],
      error: error instanceof Error && error.name === "TimeoutError" ? "provider_timeout" : "provider_error",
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
        officialSiteCited: null,
        summary:
          error === "missing_api_key"
            ? "בדיקת AI לא מוגדרת בסביבה זו."
            : "לא התקבלה תוצאה מהספק.",
        citations: [],
        rawError: error ?? "provider_error",
      };
    }

    const parsed = parseAnswer(text, input.domain, input.businessName, apiCitations, q.kind);
    let verdict: AiQueryResult["verdict"] = "unverified";
    if (q.kind === "brand_recognition") {
      verdict = parsed.businessMentioned ? (parsed.officialSiteCited ? "site_cited" : "mentioned") : "competitor_cited";
    } else if (parsed.officialSiteCited) verdict = "site_cited";
    else if (parsed.businessMentioned) verdict = "mentioned";
    else verdict = "competitor_cited";

    return {
      id: q.id,
      kind: q.kind,
      query: q.query,
      provider: "openai",
      checkedAt: now,
      verdict,
      businessMentioned: parsed.businessMentioned,
      officialSiteCited: parsed.officialSiteCited,
      summary: text,
      citations: parsed.citations.slice(0, 8),
    };
  }));
}