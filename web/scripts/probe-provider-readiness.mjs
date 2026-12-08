/** Read-only provider readiness (user_data only; no paid SERP/OpenAI calls). */
const login = process.env.DATAFORSEO_LOGIN?.trim();
const password = process.env.DATAFORSEO_PASSWORD?.trim();
if (!login || !password) {
  console.log("PROBE_FAIL missing_dataforseo_credentials");
  process.exit(2);
}
const auth = Buffer.from(`${login}:${password}`).toString("base64");
const res = await fetch("https://api.dataforseo.com/v3/appendix/user_data", {
  headers: { Authorization: `Basic ${auth}` },
  signal: AbortSignal.timeout(15_000),
});
const json = await res.json();
const money = json?.tasks?.[0]?.result?.[0]?.money;
console.log(
  "PROBE_PROVIDER",
  JSON.stringify({
    dataforSeoHttp: res.status,
    balanceUsd: money?.balance ?? null,
    currency: money?.currency ?? null,
    openAiKeyPresent: Boolean(process.env.OPENAI_API_KEY?.trim()),
    businessAiProvider: process.env.BUSINESS_VISIBILITY_AI_PROVIDER?.trim() || null,
    searchProvider: process.env.SEARCH_VISIBILITY_PROVIDER?.trim() || null,
  }),
);
process.exit(res.ok ? 0 : 1);