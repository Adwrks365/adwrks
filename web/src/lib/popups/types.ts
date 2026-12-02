export type PopupAudience = "service" | "article";

export type PopupContextKey =
  | "google-ads"
  | "seo"
  | "meta-ads"
  | "website"
  | "hosting"
  | "google-maps"
  | "digital-marketing"
  | "pricing"
  | "website-speed"
  | "general";

export type PopupMessaging = {
  popupContext: PopupContextKey;
  contextLabel: string;
  headline: string;
  description: string;
  ctaLabel: string;
};

export type PopupConfig = PopupMessaging & {
  popupId: string;
  audience: PopupAudience;
  pageTitle: string;
  pagePath: string;
  locale?: import("@/i18n/routing").Locale;
  /** Extra dialog class — e.g. pilot-specific layout without affecting other pages */
  dialogClassName?: string;
  /** Show company logo instead of text brand in popup header */
  brandLogo?: boolean;
};
