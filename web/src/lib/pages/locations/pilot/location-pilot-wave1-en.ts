import { LOCATION_EN } from "../copy-en";
import type { LocationPilotPageContent } from "./location-pilot-types";
import { assemblePilotPageContentEn, type PilotLocalEn } from "./location-pilot-assemble-en";
import { WAVE1_PILOT_BUSINESS } from "./location-pilot-wave1-business-en";
import { WAVE1_PILOT_FAQ } from "./location-pilot-wave1-faq-en";

const WAVE1_IDS = ["karmiel", "haifa", "netanya", "herzliya", "jerusalem", "ramat-gan"] as const;
export type Wave1PilotCityIdEn = (typeof WAVE1_IDS)[number];

const WAVE1_LOCALS: Record<Wave1PilotCityIdEn, PilotLocalEn> = {
  karmiel: {
    seo: { title: LOCATION_EN.karmiel.seoTitle, description: LOCATION_EN.karmiel.seoDescription },
    hero: {
      badge: "Karmiel • Galilee",
      h1: "Digital marketing in Karmiel — growth for businesses in the Galilee and nationwide",
      lead:
        "ADWRKS 365 supports businesses in Karmiel, the Galilee, and the north with Google and Meta ads, SEO, social, and websites — aligned to local and national audiences, clear measurement, and fair pricing.",
    },
    breadcrumbCurrent: "Digital marketing in Karmiel",
    services: {
      title: "Advertising and SEO for businesses in Karmiel and the Galilee",
      intro:
        "Industry, local services, or national sales — we build a channel mix for seasonality, competition, and goals to bring relevant leads from the region and beyond.",
    },
    businessTypes: { items: [...WAVE1_PILOT_BUSINESS.karmiel] },
    localNationwide: {
      label: "Karmiel & the Galilee",
      title: "A Karmiel business — local customers and national reach",
      paragraphs: [
        "Businesses in Karmiel and the Galilee often serve nearby communities or operate nationwide. We plan around real service areas, audience, and goals — without assuming a branch in every city.",
        "Targeted ads, SEO, and aligned messaging help you reach relevant customers in the north and across Israel, with fully remote guidance.",
      ],
      examples: [
        { title: "Local marketing", text: "Exposure and leads in Karmiel, the Galilee, and the north." },
        { title: "Nationwide marketing", text: "A channel mix for clients outside your home region." },
      ],
      editorialImageAlt: "Digital marketing for businesses in Karmiel and the Galilee",
    },
    faqTitle: "FAQ — digital marketing in Karmiel",
    faq: [...WAVE1_PILOT_FAQ.karmiel],
    schema: { serviceName: "Digital marketing in Karmiel", areaServedCity: "Karmiel", includeCountry: true },
    geography: { primaryRegionId: "north" },
  },
  haifa: {
    seo: { title: LOCATION_EN.haifa.seoTitle, description: LOCATION_EN.haifa.seoDescription },
    hero: {
      badge: "Haifa • Haifa metro",
      h1: "Digital marketing in Haifa — advertising and SEO for growing businesses",
      lead:
        "ADWRKS 365 supports businesses in Haifa, the metro, and the Krayot with Google and Meta ads, SEO, and websites — with audience split, personal guidance, and lead measurement.",
    },
    breadcrumbCurrent: "Digital marketing in Haifa",
    services: {
      title: "Advertising and SEO for businesses in Haifa and the area",
      intro:
        "Local services, B2B, or retail — we match channels, pages, and messaging to who you need to reach in Haifa and nationwide.",
    },
    businessTypes: { items: [...WAVE1_PILOT_BUSINESS.haifa] },
    localNationwide: {
      label: "Haifa & surrounds",
      title: "Local marketing in Haifa — with nationwide reach",
      paragraphs: [
        "Many Haifa businesses serve more than one audience: city services, institutions, or national sales. We adapt campaigns and content for each path.",
        "Service is fully online — strategy, execution, reporting, and direct communication without depending on in-city meetings.",
      ],
      examples: [
        { title: "City and Krayot clients", text: "Geo focus and messaging for local service." },
        { title: "National clients", text: "Promotion by broad service areas." },
      ],
      editorialImageAlt: "Digital marketing for businesses in Haifa",
    },
    faqTitle: "FAQ — digital marketing in Haifa",
    faq: [...WAVE1_PILOT_FAQ.haifa],
    schema: { serviceName: "Digital marketing in Haifa", areaServedCity: "Haifa", includeCountry: true },
    geography: { primaryRegionId: "north" },
  },
  netanya: {
    seo: { title: LOCATION_EN.netanya.seoTitle, description: LOCATION_EN.netanya.seoDescription },
    hero: {
      badge: "Netanya • Sharon",
      h1: "Digital marketing in Netanya — professional marketing for businesses that want to grow",
      lead:
        "ADWRKS 365 supports businesses in Netanya and the Sharon with Google and Meta ads, SEO, social, and websites — for local audiences, central Israel clients, and national reach.",
    },
    breadcrumbCurrent: "Digital marketing in Netanya",
    services: {
      title: "Advertising and SEO for businesses in Netanya and the Sharon",
      intro:
        "Services, retail, real estate, or hospitality — we separate local vs broader audiences and measure lead quality.",
    },
    businessTypes: { items: [...WAVE1_PILOT_BUSINESS.netanya] },
    localNationwide: {
      label: "Netanya & the Sharon",
      title: "Netanya — local marketing with national scale",
      paragraphs: [
        "Netanya businesses may serve residents, regional providers, or clients nationwide. We align channels and budget to your service map.",
        "Online delivery keeps guidance continuous without travel — with transparency and performance tracking.",
      ],
      examples: [
        { title: "Leads from the Sharon", text: "SEO and ads for local search intent." },
        { title: "Reach to the center and nationwide", text: "Campaigns sized to your service radius." },
      ],
      editorialImageAlt: "Digital marketing for businesses in Netanya",
    },
    faqTitle: "FAQ — digital marketing in Netanya",
    faq: [...WAVE1_PILOT_FAQ.netanya],
    schema: { serviceName: "Digital marketing in Netanya", areaServedCity: "Netanya", includeCountry: true },
    geography: { primaryRegionId: "sharon" },
  },
  herzliya: {
    seo: { title: LOCATION_EN.herzliya.seoTitle, description: LOCATION_EN.herzliya.seoDescription },
    hero: {
      badge: "Herzliya • Sharon",
      h1: "Digital marketing in Herzliya — reach the right customers",
      lead:
        "ADWRKS 365 supports companies and service providers in Herzliya with Google and Meta ads, SEO, and websites — to improve lead quality, manage budget efficiently, and grow with clear measurement.",
    },
    breadcrumbCurrent: "Digital marketing in Herzliya",
    services: {
      title: "Advertising and SEO for businesses in Herzliya",
      intro:
        "Tech, services, or B2B — sharp messaging, conversion pages, and campaigns that bring relevant leads, not vanity impressions.",
    },
    businessTypes: { items: [...WAVE1_PILOT_BUSINESS.herzliya] },
    localNationwide: {
      label: "Herzliya",
      title: "Local marketing in Herzliya — with national capability",
      paragraphs: [
        "Herzliya businesses often compete with brands from the center and Sharon. Channels, message, and value prop should explain quickly who you serve.",
        "We provide full online guidance — strategy, execution, and optimization by data for local firms and national companies.",
      ],
      examples: [
        { title: "Companies & services", text: "Campaigns and content for quality and B2B leads." },
        { title: "Retail & local", text: "Google and Maps visibility for nearby inquiries." },
      ],
      editorialImageAlt: "Digital marketing for businesses in Herzliya",
    },
    faqTitle: "FAQ — digital marketing in Herzliya",
    faq: [...WAVE1_PILOT_FAQ.herzliya],
    schema: { serviceName: "Digital marketing in Herzliya", areaServedCity: "Herzliya", includeCountry: true },
    geography: { primaryRegionId: "sharon" },
  },
  jerusalem: {
    seo: { title: LOCATION_EN.jerusalem.seoTitle, description: LOCATION_EN.jerusalem.seoDescription },
    hero: {
      badge: "Jerusalem",
      h1: "Digital marketing in Jerusalem — advertising and SEO for businesses",
      lead:
        "ADWRKS 365 supports Jerusalem businesses with Google and Meta ads, SEO, social, and websites — aligned to audience, decision cycles, and goals, with online guidance and transparent measurement.",
    },
    breadcrumbCurrent: "Digital marketing in Jerusalem",
    services: {
      title: "Advertising and SEO for businesses in Jerusalem",
      intro:
        "Local services, tourism, or organizations — channels and content that explain value, build trust, and drive relevant inquiries.",
    },
    businessTypes: { items: [...WAVE1_PILOT_BUSINESS.jerusalem] },
    localNationwide: {
      label: "Jerusalem",
      title: "Jerusalem — local marketing with nationwide option",
      paragraphs: [
        "A Jerusalem business may serve the city, nearby towns, or the whole country. Strategy follows your service map — we do not imply physical branches.",
        "We build separate tracks for broader service areas when needed — always with clear messaging and measurement.",
      ],
      examples: [
        { title: "City-focused marketing", text: "Content, SEO, and ads for local search intent." },
        { title: "Nationwide marketing", text: "Promotion for clients beyond Jerusalem." },
      ],
      editorialImageAlt: "Digital marketing for businesses in Jerusalem",
    },
    faqTitle: "FAQ — digital marketing in Jerusalem",
    faq: [...WAVE1_PILOT_FAQ.jerusalem],
    schema: { serviceName: "Digital marketing in Jerusalem", areaServedCity: "Jerusalem", includeCountry: true },
    geography: { primaryRegionId: "jerusalem-area" },
  },
  "ramat-gan": {
    seo: { title: LOCATION_EN["ramat-gan"].seoTitle, description: LOCATION_EN["ramat-gan"].seoDescription },
    hero: {
      badge: "Ramat Gan • Gush Dan",
      h1: "Digital marketing in Ramat Gan — grow in Gush Dan and nationwide",
      lead:
        "ADWRKS 365 supports businesses in Ramat Gan and Gush Dan with Google and Meta ads, SEO, and websites — for companies that want nationwide audiences with personal guidance and fair pricing.",
    },
    breadcrumbCurrent: "Digital marketing in Ramat Gan",
    services: {
      title: "Advertising and SEO for businesses in Ramat Gan and Gush Dan",
      intro:
        "Local in Gush Dan or national sales — separate messaging, geo split, and measurement to get more from ad spend.",
    },
    businessTypes: { items: [...WAVE1_PILOT_BUSINESS["ramat-gan"]] },
    localNationwide: {
      label: "Ramat Gan & Gush Dan",
      title: "Ramat Gan — next to Tel Aviv, with your own audience",
      paragraphs: [
        "Ramat Gan businesses compete with central brands. Channels should match your true radius — local, regional, or national.",
        "Professional online service nationwide with direct communication and ongoing guidance.",
      ],
      examples: [
        { title: "Gush Dan clients", text: "Ads and SEO for nearby inquiries." },
        { title: "Nationwide clients", text: "Strategy for national reach with measurement." },
      ],
      editorialImageAlt: "Digital marketing for businesses in Ramat Gan",
    },
    faqTitle: "FAQ — digital marketing in Ramat Gan",
    faq: [...WAVE1_PILOT_FAQ["ramat-gan"]],
    schema: { serviceName: "Digital marketing in Ramat Gan", areaServedCity: "Ramat Gan", includeCountry: true },
    geography: { primaryRegionId: "center" },
  },
};

export function getWave1PilotPageContentEn(id: Wave1PilotCityIdEn): LocationPilotPageContent {
  return assemblePilotPageContentEn(WAVE1_LOCALS[id]);
}

export function isWave1PilotCityIdEn(id: string): id is Wave1PilotCityIdEn {
  return (WAVE1_IDS as readonly string[]).includes(id);
}