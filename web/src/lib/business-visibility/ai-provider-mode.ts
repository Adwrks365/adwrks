export function businessAiProviderMode(): "off" | "mock" | "live" {
  const raw = process.env.BUSINESS_VISIBILITY_AI_PROVIDER?.trim().toLowerCase();

  if (raw === "off" || raw === "disabled" || raw === "false") return "off";

  if (raw === "mock" || raw === "demo") return "mock";

  if (raw === "live") {
    const hasOpenAi = Boolean(process.env.OPENAI_API_KEY?.trim());
    const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
    if (hasOpenAi || hasGemini) return "live";
    return "off";
  }

  if (process.env.VERCEL_ENV === "production") {
    const hasOpenAi = Boolean(process.env.OPENAI_API_KEY?.trim());
    const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
    if (hasOpenAi || hasGemini) return "live";
  }

  return "off";
}