import type { Locale } from "@/i18n/routing";
import type { ToolFaqItem, ToolStepCard } from "./pagespeed-tool-copy";

/** Shared marketing sections for standalone calculator tool pages. */
export type MarketingToolCopy = {
  title: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  audienceTitle: string;
  audienceItems: string[];
  howTitle: string;
  howStepCards: ToolStepCard[];
  limitsTitle: string;
  limits: string[];
  formulaTitle: string;
  formulaBody: string;
  exampleTitle: string;
  exampleBody: string;
  relatedTitle: string;
  relatedLinks: { label: string; href: string }[];
  faqTitle: string;
  faq: ToolFaqItem[];
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
  ctaHref: string;
};

export function localizeHref(href: string, locale: Locale): string {
  if (locale === "en" && href.startsWith("/") && !href.startsWith("/en/")) {
    const enMap: Record<string, string> = {
      "/google-ads/": "/en/google-ads/",
      "/website-building/": "/en/website-building/",
      "/contact-us/": "/en/contact-us/",
      "/pricing-digital-marketing/": "/en/pricing-digital-marketing/",
    };
    return enMap[href] ?? href;
  }
  return href;
}