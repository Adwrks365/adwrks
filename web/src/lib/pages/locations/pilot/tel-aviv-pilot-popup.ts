import type { Locale } from "@/i18n/routing";
import { getPopupMessaging } from "@/lib/popups/messaging";
import type { PopupConfig } from "@/lib/popups/types";
import type { LocationView } from "../registry";
import { TEL_AVIV_PILOT_HERO, TEL_AVIV_PILOT_POPUP } from "./tel-aviv-pilot-he";

/** Pilot-only popup messaging (reusable template for other cities later). */
export function telAvivPilotPopupConfig(view: LocationView, locale: Locale): PopupConfig {
  const base = getPopupMessaging("digital-marketing", locale);
  return {
    ...base,
    headline: TEL_AVIV_PILOT_POPUP.headline,
    description: TEL_AVIV_PILOT_POPUP.description,
    ctaLabel: TEL_AVIV_PILOT_POPUP.ctaLabel,
    popupId: "location-tel-aviv-pilot",
    audience: "service",
    pageTitle: TEL_AVIV_PILOT_HERO.h1,
    pagePath: view.path,
    locale,
    dialogClassName: "contextual-popup-dialog--tel-aviv-pilot",
    brandLogo: true,
  };
}