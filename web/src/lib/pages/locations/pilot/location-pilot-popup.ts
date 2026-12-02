import type { Locale } from "@/i18n/routing";
import { getPopupMessaging } from "@/lib/popups/messaging";
import type { PopupConfig } from "@/lib/popups/types";
import type { LocationView } from "../registry";
import { TEL_AVIV_PILOT_POPUP } from "./tel-aviv-pilot-he";
import { TEL_AVIV_PILOT_POPUP as TEL_AVIV_PILOT_POPUP_EN } from "./tel-aviv-pilot-en";

/** Unified location pilot popup (Wave 1+). */
export function locationPilotPopupConfig(view: LocationView, locale: Locale): PopupConfig {
  const base = getPopupMessaging("digital-marketing", locale);
  const pilotCopy = locale === "en" ? TEL_AVIV_PILOT_POPUP_EN : TEL_AVIV_PILOT_POPUP;
  return {
    ...base,
    headline: pilotCopy.headline,
    description: pilotCopy.description,
    ctaLabel: pilotCopy.ctaLabel,
    popupId: `location-pilot-${view.id}`,
    audience: "service",
    pageTitle: view.copy.h1,
    pagePath: view.path,
    locale,
    dialogClassName: "contextual-popup-dialog--tel-aviv-pilot",
    brandLogo: true,
  };
}