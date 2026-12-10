import { resolveFormLabel, type ContactFormId, isContactFormId } from "@/lib/email/contact-form-ids";
import type { Locale } from "@/i18n/routing";
import { PUBLIC_TOOLS } from "@/lib/tools/catalog";

const UNKNOWN_MARKETING = "לא ידוע";

const SERVICE_PATH_PREFIXES: { prefix: string; slug: string; labelHe: string }[] = [
  { prefix: "/seo/", slug: "seo", labelHe: "קידום אורגני (SEO)" },
  { prefix: "/google-ads/", slug: "google_ads", labelHe: "גוגל אדס" },
  { prefix: "/social-media-management/", slug: "social_media", labelHe: "ניהול סושיאל" },
  { prefix: "/website-building/", slug: "website_building", labelHe: "בניית אתרים" },
  { prefix: "/hosting-plans/", slug: "hosting", labelHe: "אחסון אתרים" },
  { prefix: "/%d7%a9%d7%99%d7%a8%d7%95%d7%aa%d7%99-%d7%a9%d7%99%d7%95%d7%95%d7%a7-%d7%93%d7%99%d7%92%d7%99%d7%98%d7%9c%d7%99/", slug: "services_hub", labelHe: "מרכז שירותים" },
];

function normalizePath(path?: string): string {
  if (!path?.trim()) return "/";
  try {
    const decoded = decodeURIComponent(path.trim());
    return decoded.endsWith("/") ? decoded : `${decoded}/`;
  } catch {
    const p = path.trim();
    return p.endsWith("/") ? p : `${p}/`;
  }
}

function detectLocale(pagePath: string): Locale {
  return pagePath.startsWith("/en/") || pagePath === "/en/" ? "en" : "he";
}

export function parseMarketingSource(pageUrl?: string): string {
  if (!pageUrl?.trim()) return UNKNOWN_MARKETING;
  try {
    const u = new URL(pageUrl);
    const source = u.searchParams.get("utm_source")?.trim();
    const medium = u.searchParams.get("utm_medium")?.trim();
    const campaign = u.searchParams.get("utm_campaign")?.trim();
    const gclid = u.searchParams.get("gclid")?.trim();
    if (source || medium || campaign) {
      return [source, medium, campaign].filter(Boolean).join(" / ");
    }
    if (gclid) return "google_ads (gclid)";
    return UNKNOWN_MARKETING;
  } catch {
    return UNKNOWN_MARKETING;
  }
}

export function resolveToolIdFromPagePath(pagePath: string): string | undefined {
  const path = normalizePath(pagePath);
  for (const tool of PUBLIC_TOOLS) {
    if (tool.status !== "live") continue;
    for (const locale of ["he", "en"] as Locale[]) {
      const href = tool.href(locale);
      const toolPath = normalizePath(href);
      if (path === toolPath || path.startsWith(toolPath)) return tool.id;
    }
  }
  return undefined;
}

export function resolveServiceFromPagePath(pagePath: string): { slug?: string; labelHe: string } {
  const path = normalizePath(pagePath).toLowerCase();
  for (const row of SERVICE_PATH_PREFIXES) {
    if (path.includes(row.prefix.toLowerCase()) || path.startsWith(decodeURIComponent(row.prefix).toLowerCase())) {
      return { slug: row.slug, labelHe: row.labelHe };
    }
  }
  return { labelHe: UNKNOWN_MARKETING };
}

export function resolveLeadSource(input: {
  formId: string;
  pagePath?: string;
  pageUrl?: string;
  message?: string;
}): {
  formId: string;
  formLabelHe: string;
  toolId?: string;
  serviceSlug?: string;
  serviceLabelHe: string;
  marketingSource: string;
  locale: Locale;
  websiteUrl?: string;
} {
  const pagePath = normalizePath(input.pagePath);
  const locale = detectLocale(pagePath);
  const formLabelHe = isContactFormId(input.formId)
    ? resolveFormLabel(input.formId)
    : `טופס (${input.formId.slice(0, 48)})`;

  let toolId = resolveToolIdFromPagePath(pagePath);
  if (input.formId === "site-check") toolId = "visibility_check";

  const service = resolveServiceFromPagePath(pagePath);
  const marketingSource = parseMarketingSource(input.pageUrl);

  const websiteFromMessage =
    input.message?.match(/https?:\/\/[^\s]+/)?.[0]?.replace(/[).,]+$/, "") ?? undefined;

  return {
    formId: input.formId,
    formLabelHe,
    toolId,
    serviceSlug: service.slug,
    serviceLabelHe: service.labelHe,
    marketingSource,
    locale,
    websiteUrl: websiteFromMessage,
  };
}