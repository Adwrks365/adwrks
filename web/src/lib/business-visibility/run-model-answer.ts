import type { PlannedAiQuery } from "./build-ai-queries";
import type { AiCitation, AiQueryResult } from "./types";

function domainInText(text: string, domain: string): boolean {
  const bare = domain.replace(/^www\./, "");
  return new RegExp(bare.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(text);
}

function parseAnswer(text: string, domain: string): {
  businessMentioned: boolean;
  officialSiteCited: boolean;
  citations: AiCitation[];
} {
  const businessMentioned = domainInText(text, domain);
  const urlRe = /https?:\/\/[^\s)\]"']+/gi;
  const citations: AiCitation[] = [];
  let officialSiteCited = false;
  for (const match of text.matchAll(urlRe)) {
    const url = match[0]!.replace(/[.,;]+$/, "");
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");
      if (host && domainInText(host, domain)) officialSiteCited = true;
      citations.push({ title: host || url, url });
    } catch {
      /* skip */
    }
  }
  return { businessMentioned, officialSiteCited, citations };
}

async function askOpenAi(query: string): Promise<string | null> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return null;
  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_VISIBILITY_MODEL?.trim() || "gpt-4.1-mini",
      tools: [{ type: "web_search_preview" }],
      input: query,
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    output_text?: string;
    output?: { type?: string; content?: { type?: string; text?: string }[] }[];
  };
  if (data.output_text?.trim()) return data.output_text.trim();
  for (const item of data.output ?? []) {
    for (const part of item.content ?? []) {
      if (part.type === "output_text" && part.text?.trim()) return part.text.trim();
    }
  }
  return null;
}

async function askGemini(query: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  if (!key) return null;
  const model = process.env.GEMINI_VISIBILITY_MODEL?.trim() || "gemini-2.0-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: query }] }],
        tools: [{ googleSearch: {} }],
      }),
      signal: AbortSignal.timeout(45_000),
    },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("\n").trim();
  return text || null;
}

export async function runModelAnswers(input: {
  domain: string;
  queries: PlannedAiQuery[];
}): Promise<AiQueryResult[]> {
  const now = new Date().toISOString();
  const out: AiQueryResult[] = [];

  for (const q of input.queries) {
    const useOpenAi = q.kind === "brand_recognition" || q.id !== "q2";
    const provider = useOpenAi ? "openai" : "gemini";
  const answer = useOpenAi ? await askOpenAi(q.query) : await askGemini(q.query);

    if (!answer) {
      out.push({
        id: q.id,
        kind: q.kind,
        query: q.query,
        provider,
        checkedAt: now,
        verdict: "unverified",
        businessMentioned: null,
        officialSiteCited: null,
        summary: "לא ניתן לאמת בבדיקה הזו",
        citations: [],
        rawError: "provider_error",
      });
      continue;
    }

    const parsed = parseAnswer(answer, input.domain);
    let verdict: AiQueryResult["verdict"] = "unverified";
    if (q.kind === "brand_recognition") {
      verdict = parsed.businessMentioned ? (parsed.officialSiteCited ? "site_cited" : "mentioned") : "competitor_cited";
    } else if (parsed.officialSiteCited) verdict = "site_cited";
    else if (parsed.businessMentioned) verdict = "mentioned";
    else verdict = "competitor_cited";

    out.push({
      id: q.id,
      kind: q.kind,
      query: q.query,
      provider,
      checkedAt: now,
      verdict,
      businessMentioned: q.kind === "brand_recognition" ? parsed.businessMentioned : parsed.businessMentioned,
      officialSiteCited: parsed.officialSiteCited,
      summary: answer.slice(0, 480),
      citations: parsed.citations.slice(0, 6),
    });
  }

  return out;
}