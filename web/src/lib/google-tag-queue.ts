import { GA4_MEASUREMENT_ID, GOOGLE_ADS_ID } from "@/lib/analytics";
import type { Locale } from "@/i18n/routing";

type GtagCommand = IArguments | Record<string, unknown>;

type GtagFn = {
  (command: "js", date: Date): void;
  (command: "config", targetId: string, params?: Record<string, unknown>): void;
  (command: "event", eventName: string, params?: Record<string, unknown>): void;
  (...args: unknown[]): void;
};

declare global {
  interface Window {
    dataLayer?: GtagCommand[];
    gtag?: GtagFn;
    /** Set before the one-time js/config pair so a later call cannot configure twice. */
    __adwrksGoogleConfig?: 1;
  }
}

/**
 * Official gtag queue. gtag.js only executes `config` / `event` / `js` commands
 * stored as an `arguments` object. A rest array is ignored, so the tag loads
 * and then sends nothing.
 */
export function ensureGoogleTagQueue() {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      window.dataLayer?.push(arguments);
    };
  }
  if (window.__adwrksGoogleConfig) return;
  window.__adwrksGoogleConfig = 1;
  window.gtag("js", new Date());
  window.gtag("config", GA4_MEASUREMENT_ID, { send_page_view: false });
  window.gtag("config", GOOGLE_ADS_ID);
}

/** One GA4 event. The queue is created first so an early call is not dropped. */
export function pushGa4Event(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  ensureGoogleTagQueue();
  window.gtag?.("event", eventName, {
    ...params,
    send_to: GA4_MEASUREMENT_ID,
  });
}

export function pushLeadSubmitEvent(locale: Locale, formId: string) {
  pushGa4Event("lead_submit", { page_locale: locale, form_id: formId });
}

const PAGE_VIEW_DEDUPE_MS = 2000;
const recentPageViews = new Map<string, number>();

/**
 * One GA4 page_view per navigation. A short dedupe window absorbs layout remounts /
 * Strict Mode-style duplicate effects without blocking a later revisit to the same URL.
 */
export function pushGa4PageView(pagePath: string, locale: Locale) {
  if (typeof window === "undefined") return;
  const key = `${locale}:${pagePath}`;
  const now = Date.now();
  const last = recentPageViews.get(key);
  if (last !== undefined && now - last < PAGE_VIEW_DEDUPE_MS) return;
  recentPageViews.set(key, now);
  pushGa4Event("page_view", {
    page_path: pagePath,
    page_location: `${window.location.origin}${pagePath}`,
    page_locale: locale,
  });
}
