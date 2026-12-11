import { notFound } from "next/navigation";
import type { Locale } from "@/i18n/routing";
import { SiteCheckRoute, siteCheckRouteMetadata } from "../_site-check/site-check-route";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  if (locale !== "he") return {};
  return siteCheckRouteMetadata("he");
}

/** Internal route segment only — public URL stays /בדיקת-אתר/ via middleware rewrite. */
export default async function HebrewSiteCheckPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (locale !== "he") notFound();
  return <SiteCheckRoute locale={"he" satisfies Locale} searchParams={searchParams} />;
}