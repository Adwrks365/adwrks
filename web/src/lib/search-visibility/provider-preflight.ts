import { paidSearchProvider, visibilityProviderMode } from "./provider-mode";
import { readScrapingdogCredits, scrapingdogCreditsCoverReserve } from "./scrapingdog-provider";
import { notifyVisibilityAdmin } from "./visibility-admin-alert";
import {
  visibilityBudgetStore,
  visibilityCreditReserve,
  visibilityProviderLowBalanceAlert,
} from "./visibility-budget";

export type ProviderPreflightResult =
  | { ok: true; provider: "dataforseo" | "scrapingdog" | "none" }
  | { ok: false; reason: string; userMessageHe: string; userMessageEn: string };

type DataForSeoUserData = {
  tasks?: { result?: { money?: { balance?: number } }[] }[];
  status_code?: number;
};

/** Live balance check before consuming visitor quota (DataForSEO appendix/user_data). */
const unavailable = {
  ok: false as const,
  userMessageHe: "בדיקת הנראות לא זמינה כרגע. אפשר לבקש בדיקה מקצועית חלופית.",
  userMessageEn: "The visibility check is unavailable right now. You can request a manual review instead.",
};

async function preflightScrapingdog(scope: string): Promise<ProviderPreflightResult> {
  if (visibilityBudgetStore() === "off") {
    return { ...unavailable, reason: "shared_quota_not_configured" };
  }
  const apiKey = process.env.SCRAPINGDOG_API_KEY?.trim();
  if (!apiKey) return { ...unavailable, reason: "missing_scrapingdog_api_key" };
  try {
    const credits = await readScrapingdogCredits(apiKey);
    console.info(
      `[visibility-preflight:${scope}]`,
      JSON.stringify({ provider: "scrapingdog", credits, reserve: visibilityCreditReserve() }),
    );
    if (!scrapingdogCreditsCoverReserve(credits)) {
      notifyVisibilityAdmin({ scope, reason: "provider_insufficient_balance" });
      return {
        ok: false,
        reason: "provider_insufficient_balance",
        userMessageHe: "לא ניתן להשלים את הבדיקה כרגע — יתרת הספק אזלה. נסו שוב מאוחר יותר או השאירו פרטים לבדיקה ידנית.",
        userMessageEn:
          "We could not complete the check — the search provider balance is empty. Try again later or leave your details for a manual review.",
      };
    }
    const lowAlert = visibilityProviderLowBalanceAlert();
    if (typeof credits === "number" && lowAlert > 0 && credits < lowAlert) {
      notifyVisibilityAdmin({ scope, reason: "provider_low_balance" });
    }
    return { ok: true, provider: "scrapingdog" };
  } catch (error) {
    console.info(`[visibility-preflight:${scope}]`, JSON.stringify({ error: error instanceof Error ? error.message : "unknown" }));
    notifyVisibilityAdmin({ scope, reason: "provider_unreachable" });
    return {
      ...unavailable,
      reason: "provider_unreachable",
      userMessageHe: "לא הצלחנו לוודא זמינות ספק החיפוש. נסו שוב בעוד כמה דקות.",
      userMessageEn: "We could not verify the search provider. Please try again in a few minutes.",
    };
  }
}

export async function preflightPaidSearchProvider(scope = "business-visibility"): Promise<ProviderPreflightResult> {
  const mode = visibilityProviderMode();
  if (mode !== "live") return { ok: true, provider: "none" };
  const provider = paidSearchProvider();
  if (provider === "scrapingdog") return preflightScrapingdog(scope);
  if (provider !== "dataforseo") return { ...unavailable, reason: "provider_off" };

  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  if (!login || !password) {
    return {
      ok: false,
      reason: "missing_dataforseo_credentials",
      userMessageHe: "בדיקת הנראות לא זמינה כרגע. אפשר לבקש בדיקה מקצועית חלופית.",
      userMessageEn: "The visibility check is unavailable right now. You can request a manual review instead.",
    };
  }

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
      `[visibility-preflight:${scope}]`,
      JSON.stringify({
        httpStatus: res.status,
        apiStatus: json.status_code ?? null,
        balanceUsd: typeof balance === "number" ? balance : null,
      }),
    );
    if (typeof balance === "number" && balance <= 0) {
      notifyVisibilityAdmin({ scope, reason: "provider_insufficient_balance", httpStatus: res.status });
      return {
        ok: false,
        reason: "provider_insufficient_balance",
        userMessageHe: "לא ניתן להשלים את הבדיקה כרגע — יתרת הספק אזלה. נסו שוב מאוחר יותר או השאירו פרטים לבדיקה ידנית.",
        userMessageEn:
          "We could not complete the check — the search provider balance is empty. Try again later or leave your details for a manual review.",
      };
    }
    if (json.status_code != null && json.status_code !== 20000) {
      notifyVisibilityAdmin({
        scope,
        reason: "provider_auth_or_api_error",
        httpStatus: res.status,
      });
      return {
        ok: false,
        reason: "provider_auth_or_api_error",
        userMessageHe: "בדיקת הנראות לא זמינה כרגע. אפשר לבקש בדיקה מקצועית חלופית.",
        userMessageEn: "The visibility check is unavailable right now. You can request a manual review instead.",
      };
    }
    return { ok: true, provider: "dataforseo" };
  } catch (error) {
    console.info(`[visibility-preflight:${scope}]`, JSON.stringify({ error: error instanceof Error ? error.message : "unknown" }));
    notifyVisibilityAdmin({ scope, reason: "provider_unreachable" });
    return {
      ok: false,
      reason: "provider_unreachable",
      userMessageHe: "לא הצלחנו לוודא זמינות ספק החיפוש. נסו שוב בעוד כמה דקות.",
      userMessageEn: "We could not verify the search provider. Please try again in a few minutes.",
    };
  }
}