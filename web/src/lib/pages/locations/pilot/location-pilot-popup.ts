import type { Locale } from "@/i18n/routing";
import { getPopupMessaging } from "@/lib/popups/messaging";
import type { PopupConfig } from "@/lib/popups/types";
import type { LocationView } from "../registry";
import { TEL_AVIV_PILOT_POPUP } from "./tel-aviv-pilot-he";

/** Unified location pilot popup (Wave 1+). */
export function locationPilotPopupConfig(view: LocationView, locale: Locale): PopupConfig {
  const base = getPopupMessaging("digital-marketing", locale);
  return {
    ...base,
    headline: TEL_AVIV_PILOT_POPUP.headline,
    description: TEL_AVIV_PILOT_POPUP.description,
    ctaLabel: TEL_AVIV_PILOT_POPUP.ctaLabel,
    popupId: `location-pilot-${view.id}`,
    audience: "service",
    pageTitle: view.copy.h1,
    pagePath: view.path,
    locale,
    dialogClassName: "contextual-popup-dialog--tel-aviv-pilot",
    brandLogo: true,
  };
}