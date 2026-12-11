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
  if (locale !== "en") return {};
  return siteCheckRouteMetadata("en");
}

export default async function EnglishSiteCheckPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (locale !== "en") notFound();
  return <SiteCheckRoute locale={"en" satisfies Locale} searchParams={searchParams} />;
}