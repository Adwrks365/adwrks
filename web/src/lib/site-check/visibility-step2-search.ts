import { matchIsraelSearchCity, selectionFromPickerValue, type SearchLocationSelection } from "@/lib/search-visibility/provider-search-location";
import type { SiteCheckLocale } from "./types";

export type Step2SearchMode = "local" | "country" | "other";

export function resolveStep2SearchSelection(input: {
  mode: Step2SearchMode;
  locale: SiteCheckLocale;
  searchPick: string;
  customSettlement: string;
  detectedLocalCode?: number;
  detectedLocalLabel?: string;
}): { selection: SearchLocationSelection; blocked: boolean; unsupportedCustom: boolean } {
  if (input.mode === "country") {
    return { selection: { granularity: "country" }, blocked: false, unsupportedCustom: false };
  }
  if (input.mode === "local" && input.detectedLocalCode && input.detectedLocalLabel) {
    return {
      selection: {
        granularity: "city",
        locationCode: input.detectedLocalCode,
        cityLabel: input.detectedLocalLabel,
      },
      blocked: false,
      unsupportedCustom: false,
    };
  }
  const custom = input.customSettlement.trim();
  if (custom) {
    const hit = matchIsraelSearchCity(custom);
    if (!hit) {
      return {
        selection: selectionFromPickerValue(input.searchPick, input.locale),
        blocked: true,
        unsupportedCustom: true,
      };
    }
    const cityLabel = input.locale === "en" ? hit.nameEn : hit.nameHe;
    return {
      selection: { granularity: "city", locationCode: hit.code, cityLabel },
      blocked: false,
      unsupportedCustom: false,
    };
  }
  const fromPick = selectionFromPickerValue(input.searchPick, input.locale);
  if (input.mode === "other" && fromPick.granularity === "country") {
    return { selection: fromPick, blocked: true, unsupportedCustom: false };
  }
  return { selection: fromPick, blocked: false, unsupportedCustom: false };
}