import { LOCATION_EN } from "../copy-en";
import type { LocationPilotPageContent } from "./location-pilot-types";
import { assemblePilotPageContentEn, type PilotLocalEn } from "./location-pilot-assemble-en";
import { WAVE2_PILOT_BUSINESS } from "./location-pilot-wave2-business-en";
import { WAVE2_PILOT_FAQ } from "./location-pilot-wave2-faq-en";
import { buildWave2RegionCityLinks } from "./location-pilot-wave2-region-cities";

const WAVE2_IDS = ["north", "krayot", "sharon", "center", "south", "jerusalem-area"] as const;
export type Wave2PilotRegionIdEn = (typeof WAVE2_IDS)[number];

const REGION_CITIES_SECTION = { title: "Digital marketing in cities across the region" } as const;

type Wave2LocalEn = PilotLocalEn & {
  id: Wave2PilotRegionIdEn;
  regionCitiesIntro: string;
};

const WAVE2_LOCALS: Record<Wave2PilotRegionIdEn, Wave2LocalEn> = {
  north: {
    id: "north",
    pageKind: "region",
    seo: { title: LOCATION_EN.north.seoTitle, description: LOCATION_EN.north.seoDescription },
    hero: {
      badge: "Northern Israel • Galilee",
      h1: "Digital marketing in Northern Israel — for Galilee, valleys, and national reach",
      lead:
        "ADWRKS 365 supports northern businesses with Google and Meta ads, SEO, social, and websites — for one city, several towns, or clients nationwide.",
    },
    breadcrumbCurrent: "Digital marketing in Northern Israel",
    services: {
      title: "Advertising and SEO for businesses in the north",
      intro:
        "Northern marketing needs clear geo targeting — from Haifa and Karmiel to national reach. We build a mix that brings relevant leads without wasting budget on areas you do not serve.",
    },
    businessTypes: { items: [...WAVE2_PILOT_BUSINESS.north] },
    localNationwide: {
      label: "Northern Israel",
      title: "A northern business — local, regional, and national",
      paragraphs: [
        "Many northern businesses serve one town, several Galilee cities, or clients nationwide. We align messages, geo radii, and content to real service areas.",
        "Practical examples can reference Haifa, Karmiel, Akko, and Afula where relevant — without creating pages for towns not on the site.",
      ],
      examples: [
        { title: "Several towns", text: "Separate ads and keywords when the service message differs by city." },
        { title: "National from a northern base", text: "A national track beside local campaigns — measured by source." },
      ],
      editorialImageAlt: "Digital marketing for businesses in Northern Israel",
    },
    faqTitle: "FAQ — digital marketing in Northern Israel",
    faq: [...WAVE2_PILOT_FAQ.north],
    schema: { serviceName: "Digital marketing in Northern Israel", areaServedRegion: "Northern Israel", includeCountry: true },
    geography: { primaryRegionId: "north" },
    regionCitiesIntro:
      "City pages in the north link directly to city-specific marketing. This region page fits operators active across multiple towns.",
  },
  krayot: {
    id: "krayot",
    pageKind: "region",
    seo: { title: LOCATION_EN.krayot.seoTitle, description: LOCATION_EN.krayot.seoDescription },
    hero: {
      badge: "Krayot • Haifa metro",
      h1: "Digital marketing in the Krayot — geo split around Haifa",
      lead:
        "ADWRKS 365 builds campaigns for Krayot businesses — split between Kiryat Ata, Motzkin, Bialik, Yam, and Kiryat Haim, with the right link to Haifa metro demand.",
    },
    breadcrumbCurrent: "Digital marketing in the Krayot",
    services: {
      title: "Advertising and SEO for businesses in the Krayot",
      intro:
        "Krayot marketing keeps spend focused — ads and SEO by service radius, not one ad for all of the north.",
    },
    businessTypes: { items: [...WAVE2_PILOT_BUSINESS.krayot] },
    localNationwide: {
      label: "Krayot",
      title: "Local split vs greater Haifa",
      paragraphs: [
        "The Krayot compete closely with Haifa. We align geography, message, and channels to the town you operate in and real travel distance.",
        "We can describe service zones such as Ata, Motzkin, Bialik, and Kiryat Haim in copy — without links to unpublished town pages.",
      ],
      examples: [
        { title: "Ads per Krayot city", text: "Separation when CPC or message differs between towns." },
        { title: "Link to Haifa", text: "A separate track when service reaches the metro." },
      ],
      editorialImageAlt: "Digital marketing in the Krayot",
    },
    faqTitle: "FAQ — digital marketing in the Krayot",
    faq: [...WAVE2_PILOT_FAQ.krayot],
    schema: { serviceName: "Digital marketing in the Krayot", areaServedRegion: "Krayot", includeCountry: true },
    geography: { primaryRegionId: "north", subRegionId: "krayot" },
    regionCitiesIntro: "Links to relevant city pages in the area. The Krayot sub-region also connects to the north region page.",
  },
  sharon: {
    id: "sharon",
    pageKind: "region",
    seo: { title: LOCATION_EN.sharon.seoTitle, description: LOCATION_EN.sharon.seoDescription },
    hero: {
      badge: "Sharon",
      h1: "Digital marketing in the Sharon — multiple cities and national reach",
      lead:
        "ADWRKS 365 supports Sharon businesses with Google Ads, SEO, Meta, and websites — local audience, expansion toward the center, and national activity when needed.",
    },
    breadcrumbCurrent: "Digital marketing in the Sharon",
    services: {
      title: "Advertising and SEO for businesses in the Sharon",
      intro:
        "Sharon growth needs separation between cities — Netanya, Herzliya, Kfar Saba, and more — and sometimes a track for Gush Dan clients.",
    },
    businessTypes: { items: [...WAVE2_PILOT_BUSINESS.sharon] },
    localNationwide: {
      label: "Sharon",
      title: "Several Sharon cities — and sometimes the center",
      paragraphs: [
        "A Sharon business may serve one city, several coastal towns, or clients nationwide. Split budget and messages so you do not pay twice for the same click.",
        "We fit campaigns for local firms, online stores, and services that operate beyond the Sharon.",
      ],
      examples: [
        { title: "Multi-city Sharon", text: "Budget hierarchy when you advertise in several towns." },
        { title: "Sharon to nationwide", text: "National messaging when infrastructure supports it." },
      ],
      editorialImageAlt: "Digital marketing in the Sharon",
    },
    faqTitle: "FAQ — digital marketing in the Sharon",
    faq: [...WAVE2_PILOT_FAQ.sharon],
    schema: { serviceName: "Digital marketing in the Sharon", areaServedRegion: "Sharon", includeCountry: true },
    geography: { primaryRegionId: "sharon" },
    regionCitiesIntro: "City pages in the Sharon for direct navigation. This page fits businesses active across several towns.",
  },
  center: {
    id: "center",
    pageKind: "region",
    seo: { title: LOCATION_EN.center.seoTitle, description: LOCATION_EN.center.seoDescription },
    hero: {
      badge: "Central Israel • Gush Dan",
      h1: "Digital marketing in Central Israel — Gush Dan and nationwide",
      lead:
        "ADWRKS 365 supports central businesses with Google and Meta ads, SEO, social, and websites — for one city in Gush Dan, several cities, or national clients.",
    },
    breadcrumbCurrent: "Digital marketing in Central Israel",
    services: {
      title: "Advertising and SEO for businesses in the center",
      intro:
        "Center marketing demands tight geo split and sharp offers — competition is high in Gush Dan. We bring relevant leads without burning budget on the wrong cities.",
    },
    businessTypes: { items: [...WAVE2_PILOT_BUSINESS.center] },
    localNationwide: {
      label: "Central Israel",
      title: "Gush Dan — local, multi-city, national",
      paragraphs: [
        "Center businesses often serve one city, several Gush Dan towns, or the whole country. Campaigns follow your real map.",
        "Examples can reference Tel Aviv, Ramat Gan, Petah Tikva, and Rishon LeZion via existing city pages — not new URLs.",
      ],
      examples: [
        { title: "Several Gush Dan cities", text: "Separate measurement per city when service differs." },
        { title: "National from the center", text: "National track with local competition managed separately." },
      ],
      editorialImageAlt: "Digital marketing in Central Israel",
    },
    faqTitle: "FAQ — digital marketing in Central Israel",
    faq: [...WAVE2_PILOT_FAQ.center],
    schema: { serviceName: "Digital marketing in Central Israel", areaServedRegion: "Central Israel", includeCountry: true },
    geography: { primaryRegionId: "center" },
    regionCitiesIntro: "City pages in Gush Dan for focused intent. This page fits multi-city central operators.",
  },
  south: {
    id: "south",
    pageKind: "region",
    seo: { title: LOCATION_EN.south.seoTitle, description: LOCATION_EN.south.seoDescription },
    hero: {
      badge: "Southern Israel",
      h1: "Digital marketing in Southern Israel — Negev and coastal south",
      lead:
        "ADWRKS 365 supports southern businesses with Google and Meta ads, SEO, social, and websites — for Beer Sheva, Ashdod, Ashkelon, and national reach.",
    },
    breadcrumbCurrent: "Digital marketing in Southern Israel",
    services: {
      title: "Advertising and SEO for businesses in the south",
      intro:
        "Southern marketing needs honest geo lists and gradual expansion — not a single “all south” campaign on day one.",
    },
    businessTypes: { items: [...WAVE2_PILOT_BUSINESS.south] },
    localNationwide: {
      label: "Southern Israel",
      title: "Local south — regional and national",
      paragraphs: [
        "Southern businesses may focus on one city, a cluster, or national sales. We align channels and budget accordingly.",
        "City examples include Beer Sheva, Ashdod, and Ashkelon via existing pages.",
      ],
      examples: [
        { title: "City clusters", text: "Separate campaigns when offer differs between southern cities." },
        { title: "National sales", text: "National messaging when logistics and tracking support it." },
      ],
      editorialImageAlt: "Digital marketing in Southern Israel",
    },
    faqTitle: "FAQ — digital marketing in Southern Israel",
    faq: [...WAVE2_PILOT_FAQ.south],
    schema: { serviceName: "Digital marketing in Southern Israel", areaServedRegion: "Southern Israel", includeCountry: true },
    geography: { primaryRegionId: "south" },
    regionCitiesIntro: "City pages in the south for direct navigation. This page fits multi-city southern operators.",
  },
  "jerusalem-area": {
    id: "jerusalem-area",
    pageKind: "region",
    seo: {
      title: LOCATION_EN["jerusalem-area"].seoTitle,
      description:
        "Digital marketing for businesses in Jerusalem and the wider area — Google Ads, SEO, Meta, and websites. Remote guidance nationwide from Adwrks 365.",
    },
    hero: {
      badge: "Jerusalem area",
      h1: "Digital marketing in the Jerusalem area — city and surrounding towns",
      lead:
        "ADWRKS 365 supports businesses in Jerusalem and the wider area with Google and Meta ads, SEO, social, and websites — split by audience and service radius.",
    },
    breadcrumbCurrent: "Digital marketing in the Jerusalem area",
    services: {
      title: "Advertising and SEO for businesses in the Jerusalem area",
      intro:
        "Area marketing separates Jerusalem city intent from wider towns — separate messages, geo, and measurement.",
    },
    businessTypes: { items: [...WAVE2_PILOT_BUSINESS["jerusalem-area"]] },
    localNationwide: {
      label: "Jerusalem area",
      title: "Jerusalem — hub for a wider service map",
      paragraphs: [
        "Operators may center on Jerusalem while serving surrounding towns. Strategy reflects both without implying branches everywhere.",
        "The Jerusalem city page covers city-focused intent; this page covers multi-town operators.",
      ],
      examples: [
        { title: "City vs area", text: "Different tracks when message or competition differs." },
        { title: "Nationwide", text: "National channel when offer is not location-bound." },
      ],
      editorialImageAlt: "Digital marketing in the Jerusalem area",
    },
    faqTitle: "FAQ — digital marketing in the Jerusalem area",
    faq: [...WAVE2_PILOT_FAQ["jerusalem-area"]],
    schema: {
      serviceName: "Digital marketing in the Jerusalem area",
      areaServedRegion: "Jerusalem area",
      includeCountry: true,
    },
    geography: { primaryRegionId: "jerusalem-area" },
    regionCitiesIntro:
      "Jerusalem city page for city-focused marketing. This area page is for businesses across multiple towns in the region.",
  },
};

export function getWave2PilotPageContentEn(id: Wave2PilotRegionIdEn): LocationPilotPageContent {
  const local = WAVE2_LOCALS[id];
  const cityLinks = buildWave2RegionCityLinks(id, "en");
  const base = assemblePilotPageContentEn(local);
  return {
    ...base,
    pageKind: "region",
    regionCities: {
      title: id === "north" ? "Digital marketing in northern cities and regions" : REGION_CITIES_SECTION.title,
      intro: local.regionCitiesIntro,
      cities: cityLinks,
    },
  };
}

export function isWave2PilotRegionIdEn(id: string): id is Wave2PilotRegionIdEn {
  return (WAVE2_IDS as readonly string[]).includes(id);
}