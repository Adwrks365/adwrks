import { fetchDataForSeoAccountBalance } from "./dataforseo-account-balance";
import { visibilityProviderMode } from "./provider-mode";
import { notifyVisibilityAdmin } from "./visibility-admin-alert";
import { providerBalancePassesFloor } from "./visibility-budget";

export type ProviderPreflightResult =
  | { ok: true; provider: "dataforseo" | "scrapingdog" | "none" }
  | { ok: false; reason: string; userMessageHe: string; userMessageEn: string };

/** Live balance check before consuming visitor quota (DataForSEO appendix/user_data). */
export async function preflightPaidSearchProvider(scope = "business-visibility"): Promise<ProviderPreflightResult> {
  const mode = visibilityProviderMode();
  if (mode !== "live") return { ok: true, provider: "none" };

  const balanceRes = await fetchDataForSeoAccountBalance(scope);
  if (!balanceRes.ok) {
    if (balanceRes.reason === "missing_credentials") {
      return {
        ok: false,
        reason: "missing_dataforseo_credentials",
        userMessageHe: "בדיקת הנראות לא זמינה כרגע. אפשר לבקש בדיקה מקצועית חלופית.",
        userMessageEn: "The visibility check is unavailable right now. You can request a manual review instead.",
      };
    }
    notifyVisibilityAdmin({ scope, reason: balanceRes.reason });
    return {
      ok: false,
      reason: balanceRes.reason === "unreachable" ? "provider_unreachable" : "provider_auth_or_api_error",
      userMessageHe:
        balanceRes.reason === "unreachable"
          ? "לא הצלחנו לוודא זמינות ספק החיפוש. נסו שוב בעוד כמה דקות."
          : "בדיקת הנראות לא זמינה כרגע. אפשר לבקש בדיקה מקצועית חלופית.",
      userMessageEn:
        balanceRes.reason === "unreachable"
          ? "We could not verify the search provider. Please try again in a few minutes."
          : "The visibility check is unavailable right now. You can request a manual review instead.",
    };
  }

  const balance = balanceRes.balanceUsd;
  if (!providerBalancePassesFloor(balance)) {
    notifyVisibilityAdmin({ scope, reason: "provider_insufficient_balance" });
    return {
      ok: false,
      reason: "provider_insufficient_balance",
      userMessageHe: "לא ניתן להשלים את הבדיקה כרגע — יתרת הספק אזלה. נסו שוב מאוחר יותר או השאירו פרטים לבדיקה ידנית.",
      userMessageEn:
        "We could not complete the check — the search provider balance is empty. Try again later or leave your details for a manual review.",
    };
  }
  return { ok: true, provider: "dataforseo" };
}