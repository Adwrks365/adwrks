export type DataForSeoBalanceResult =
  | { ok: true; balanceUsd: number; statusCode: number | null }
  | { ok: false; reason: "missing_credentials" | "unreachable" | "api_error" | "balance_unavailable" };

type DataForSeoUserData = {
  tasks?: { result?: { money?: { balance?: number } }[] }[];
  status_code?: number;
};

/**
 * GET /v3/appendix/user_data — account metadata + balance (no SERP task; not a paid search call).
 * @see https://docs.dataforseo.com/v3/appendix-user_data/
 */
export async function fetchDataForSeoAccountBalance(scope = "balance"): Promise<DataForSeoBalanceResult> {
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  if (!login || !password) return { ok: false, reason: "missing_credentials" };

  const auth = Buffer.from(`${login}:${password}`).toString("base64");
  try {
    const res = await fetch("https://api.dataforseo.com/v3/appendix/user_data", {
      method: "GET",
      headers: { Authorization: `Basic ${auth}` },
      signal: AbortSignal.timeout(20_000),
    });
    const json = (await res.json()) as DataForSeoUserData;
    const balance = json.tasks?.[0]?.result?.[0]?.money?.balance;
    console.info(
      `[dataforseo-balance:${scope}]`,
      JSON.stringify({
        httpStatus: res.status,
        apiStatus: json.status_code ?? null,
        balanceUsd: typeof balance === "number" ? balance : null,
      }),
    );
    if (json.status_code != null && json.status_code !== 20000) {
      return { ok: false, reason: "api_error" };
    }
    if (typeof balance !== "number" || !Number.isFinite(balance)) {
      return { ok: false, reason: "balance_unavailable" };
    }
    return { ok: true, balanceUsd: balance, statusCode: json.status_code ?? null };
  } catch {
    return { ok: false, reason: "unreachable" };
  }
}