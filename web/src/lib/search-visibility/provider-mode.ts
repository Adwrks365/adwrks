export type PaidSearchProvider = "off" | "dataforseo" | "scrapingdog";

function providerSetting(): string {
  if (process.env.VISIBILITY_KILL_SWITCH?.trim().toLowerCase() === "on") return "off";
  return process.env.SEARCH_VISIBILITY_PROVIDER?.trim().toLowerCase() ?? "";
}

function dataForSeoConfigured(): boolean {
  return Boolean(process.env.DATAFORSEO_LOGIN?.trim() && process.env.DATAFORSEO_PASSWORD?.trim());
}

/** Which paid SERP vendor the free visibility check may call. Production stays on DataForSEO until this env changes. */
export function paidSearchProvider(): PaidSearchProvider {
  const raw = providerSetting();
  if (raw === "off" || raw === "disabled" || raw === "false") return "off";
  if (raw === "scrapingdog") return process.env.SCRAPINGDOG_API_KEY?.trim() ? "scrapingdog" : "off";
  if (raw === "live" || raw === "dataforseo") return dataForSeoConfigured() ? "dataforseo" : "off";
  return "off";
}

export function visibilityProviderMode(): "off" | "mock" | "live" {
  const raw = providerSetting();
  if (raw === "mock" || raw === "demo") return "mock";
  if (paidSearchProvider() !== "off") return "live";
  return "off";
}
