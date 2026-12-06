"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import type { Locale } from "@/i18n/routing";
import { GA4_MEASUREMENT_ID } from "@/lib/analytics";
import { ensureGoogleTagQueue, pushGa4Event, pushLeadSubmitEvent } from "@/lib/google-tag-queue";

export { pushLeadSubmitEvent };

const ANALYTICS_DEFER_MS = 2500;

function scheduleDeferredAnalytics(load: () => void) {
  let started = false;
  const run = () => {
    if (started) return;
    started = true;
    cleanup();
    load();
  };

  const interactionOptions = { capture: true, once: true, passive: true } as const;
  const onInteraction = () => run();

  window.addEventListener("pointerdown", onInteraction, interactionOptions);
  window.addEventListener("keydown", onInteraction, interactionOptions);
  window.addEventListener("touchstart", onInteraction, interactionOptions);
  window.addEventListener("scroll", onInteraction, interactionOptions);

  const timeoutId = window.setTimeout(run, ANALYTICS_DEFER_MS);

  let idleId: number | undefined;
  if ("requestIdleCallback" in window) {
    idleId = window.requestIdleCallback(() => run(), { timeout: ANALYTICS_DEFER_MS + 1500 });
  }

  function cleanup() {
    window.clearTimeout(timeoutId);
    if (idleId !== undefined && "cancelIdleCallback" in window) {
      window.cancelIdleCallback(idleId);
    }
    window.removeEventListener("pointerdown", onInteraction, interactionOptions);
    window.removeEventListener("keydown", onInteraction, interactionOptions);
    window.removeEventListener("touchstart", onInteraction, interactionOptions);
    window.removeEventListener("scroll", onInteraction, interactionOptions);
  }

  return cleanup;
}

function injectGoogleTags() {
  if (document.querySelector('script[data-google-tags="gtag-js"]')) return;
  ensureGoogleTagQueue();

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
  script.dataset.googleTags = "gtag-js";
  document.head.appendChild(script);
}

function GoogleTagsLoader() {
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    ensureGoogleTagQueue();
    return scheduleDeferredAnalytics(injectGoogleTags);
  }, []);

  return null;
}

function PageViewTracker({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    const query = searchParams.toString();
    const pagePath = query ? `${pathname}?${query}` : pathname;
    const pageKey = `${locale}:${pagePath}`;
    if (lastSent.current === pageKey) return;
    lastSent.current = pageKey;
    pushGa4Event("page_view", {
      page_path: pagePath,
      page_location: `${window.location.origin}${pagePath}`,
      page_locale: locale,
    });
  }, [pathname, searchParams, locale]);

  return null;
}

type GoogleTagsProps = {
  locale?: Locale;
};

export function GoogleTags({ locale = "he" }: GoogleTagsProps) {
  return (
    <>
      <GoogleTagsLoader />
      <Suspense fallback={null}>
        <PageViewTracker locale={locale} />
      </Suspense>
    </>
  );
}
