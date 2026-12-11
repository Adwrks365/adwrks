import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/JsonLd";
import { SiteCheckPage } from "@/components/pages/SiteCheckPage";
import type { Locale } from "@/i18n/routing";
import { buildAreaMetadata } from "@/lib/pages/locations/metadata";
import { SITE_CHECK_EN_PATH, SITE_CHECK_HE_PATH } from "@/lib/pages/site-check/paths";
import { getSiteCheckView } from "@/lib/pages/site-check/registry";
import { buildSiteCheckJsonLd } from "@/lib/pages/site-check/schema";

export const dynamic = "force-dynamic";

type SiteCheckRouteProps = {
  locale: Locale;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function siteCheckRouteMetadata(locale: Locale): Promise<Metadata> {
  const path = locale === "en" ? SITE_CHECK_EN_PATH : SITE_CHECK_HE_PATH;
  const siteCheck = getSiteCheckView(path, locale);
  if (!siteCheck) return {};
  return buildAreaMetadata(
    siteCheck.path,
    siteCheck.copy.seoTitle,
    siteCheck.copy.seoDescription,
    locale,
  );
}

export async function SiteCheckRoute({ locale, searchParams }: SiteCheckRouteProps) {
  setRequestLocale(locale);
  const path = locale === "en" ? SITE_CHECK_EN_PATH : SITE_CHECK_HE_PATH;
  const siteCheck = getSiteCheckView(path, locale);
  if (!siteCheck) notFound();

  const sp = searchParams ? await searchParams : {};
  const focusSeo = sp?.focus === "seo";
  const heroTitle = focusSeo ? siteCheck.copy.seoFocusTitle : siteCheck.copy.title;

  return (
    <>
      <JsonLd data={buildSiteCheckJsonLd(locale, siteCheck.copy)} />
      <SiteCheckPage view={siteCheck} heroTitle={heroTitle} />
    </>
  );
}