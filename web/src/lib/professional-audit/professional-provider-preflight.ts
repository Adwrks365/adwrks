import { fetchDataForSeoAccountBalance } from "@/lib/search-visibility/dataforseo-account-balance";
import {
  providerBalanceLowBalanceWarning,
  providerBalancePassesFloor,
  providerBalanceSupportsEstimatedSpend,
  visibilityProviderBalanceReserveMicros,
  visibilityProviderLowBalanceAlertMicros,
} from "@/lib/search-visibility/visibility-budget";

export type ProfessionalProviderPreflight =
  | {
      ok: true;
      balanceUsd: number;
      lowBalanceWarning: boolean;
      reserveUsd: number;
      alertThresholdUsd: number;
      balanceAfterRunUsd: number;
    }
  | {
      ok: false;
      reason:
        | "missing_credentials"
        | "unreachable"
        | "api_error"
        | "balance_unavailable"
        | "provider_insufficient_balance"
        | "provider_insufficient_for_run";
      messageHe: string;
    };

export async function professionalProviderPreflight(input: {
  estimatedMaxUsd: number;
  scope?: string;
}): Promise<ProfessionalProviderPreflight> {
  const estimatedMaxUsd = Math.max(0, input.estimatedMaxUsd);
  const reserveUsd = visibilityProviderBalanceReserveMicros() / 1_000_000;
  const alertThresholdUsd = visibilityProviderLowBalanceAlertMicros() / 1_000_000;

  const balanceRes = await fetchDataForSeoAccountBalance(input.scope ?? "professional-audit");
  if (!balanceRes.ok) {
    const messageHe =
      balanceRes.reason === "missing_credentials"
        ? "חסרים פרטי התחברות ל-DataForSEO — לא ניתן לאמת יתרת ספק."
        : balanceRes.reason === "unreachable"
          ? "לא ניתן ליצור קשר עם DataForSEO לאימות יתרה. נסו שוב בעוד כמה דקות."
          : "לא ניתן לאמת יתרת ספק DataForSEO. קריאות בתשלום חסומות.";
    return { ok: false, reason: balanceRes.reason, messageHe };
  }

  const balanceUsd = balanceRes.balanceUsd;
  if (!providerBalancePassesFloor(balanceUsd)) {
    return {
      ok: false,
      reason: "provider_insufficient_balance",
      messageHe:
        "יתרת הספק ריקה או נמוכה מדי (מתחת ליתרת הביטחון). לא ניתן להריץ בדיקה בתשלום עד טעינת חשבון.",
    };
  }

  if (!providerBalanceSupportsEstimatedSpend(balanceUsd, estimatedMaxUsd)) {
    return {
      ok: false,
      reason: "provider_insufficient_for_run",
      messageHe: `יתרת הספק אינה מספקת לעלות המרבית המשוערת (~$${estimatedMaxUsd.toFixed(4)}) יחד עם יתרת הביטחון ($${reserveUsd.toFixed(2)}).`,
    };
  }

  return {
    ok: true,
    balanceUsd,
    lowBalanceWarning: providerBalanceLowBalanceWarning(balanceUsd),
    reserveUsd,
    alertThresholdUsd,
    balanceAfterRunUsd: Number((balanceUsd - estimatedMaxUsd).toFixed(6)),
  };
}