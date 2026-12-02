import { LOCATION_EN } from "../copy-en";
import type { LocationPilotPageContent } from "./location-pilot-types";
import type { PrimaryRegionId } from "../location-geography";
import { assemblePilotPageContentEn, type PilotLocalEn } from "./location-pilot-assemble-en";
import { WAVE3_PILOT_BUSINESS } from "./location-pilot-wave3-business-en";
import { WAVE3_PILOT_FAQ } from "./location-pilot-wave3-faq-en";

export const WAVE3_IDS = [
  "akko",
  "afula",
  "hadera",
  "petah-tikva",
  "rishon-lezion",
  "holon",
  "bat-yam",
  "kfar-saba",
  "raanana",
  "beer-sheva",
  "ashdod",
  "ashkelon",
] as const;

export type Wave3PilotCityIdEn = (typeof WAVE3_IDS)[number];

function cityBlock(
  id: Wave3PilotCityIdEn,
  badge: string,
  h1: string,
  lead: string,
  servicesTitle: string,
  servicesIntro: string,
  local: Omit<PilotLocalEn["localNationwide"], never>,
  schemaCity: string,
  geography: { primaryRegionId: PrimaryRegionId },
): PilotLocalEn {
  const copy = LOCATION_EN[id];
  return {
    seo: { title: copy.seoTitle, description: copy.seoDescription },
    hero: { badge, h1, lead },
    breadcrumbCurrent: `Digital marketing in ${schemaCity}`,
    services: { title: servicesTitle, intro: servicesIntro },
    businessTypes: { items: [...WAVE3_PILOT_BUSINESS[id]] },
    localNationwide: local,
    faqTitle: `FAQ — digital marketing in ${schemaCity}`,
    faq: [...WAVE3_PILOT_FAQ[id]],
    schema: { serviceName: `Digital marketing in ${schemaCity}`, areaServedCity: schemaCity, includeCountry: true },
    geography,
  };
}

const WAVE3_LOCALS: Record<Wave3PilotCityIdEn, PilotLocalEn> = {
  akko: cityBlock(
    "akko",
    "Akko • North",
    "Digital marketing in Akko — tourism, retail, and local services",
    "ADWRKS 365 supports Akko businesses with Google and Meta ads, SEO, social, and websites — separating visitors and residents, with clear measurement and remote guidance.",
    "Advertising and SEO for businesses in Akko and the area",
    "Tourism, hospitality, retail, and community services — a channel mix that brings relevant leads without blending incompatible audiences.",
    {
      label: "Akko & the north",
      title: "Akko — local, tourism, and national",
      paragraphs: [
        "Many Akko businesses speak to residents and visitors in different seasons. Messages, channels, and content target who should actually convert.",
        "When sales happen outside the city, add a national track beside local focus — measured separately.",
      ],
      examples: [
        { title: "Residents vs visitors", text: "Seasonal and audience-specific campaigns." },
        { title: "National sales", text: "Separate track when service extends beyond Akko." },
      ],
      editorialImageAlt: "Digital marketing for businesses in Akko",
    },
    "Akko",
    { primaryRegionId: "north" },
  ),
  afula: cityBlock(
    "afula",
    "Afula • Jezreel Valley",
    "Digital marketing in Afula — valley businesses and national reach",
    "ADWRKS 365 supports Afula and Jezreel Valley businesses with Google and Meta ads, SEO, and websites — local focus with optional national scale.",
    "Advertising and SEO for businesses in Afula",
    "Agriculture, services, and regional trade — marketing aligned to valley audiences and broader clients.",
    {
      label: "Afula & the valley",
      title: "Valley businesses — local roots, wider clients",
      paragraphs: [
        "Valley operators often serve nearby towns and national buyers. Strategy follows the real map, not a generic regional label.",
        "Remote guidance keeps execution steady without travel overhead.",
      ],
      examples: [
        { title: "Regional service", text: "Geo campaigns across the valley." },
        { title: "National clients", text: "Messaging when logistics support it." },
      ],
      editorialImageAlt: "Digital marketing in Afula",
    },
    "Afula",
    { primaryRegionId: "north" },
  ),
  hadera: cityBlock(
    "hadera",
    "Hadera • Sharon",
    "Digital marketing in Hadera — Sharon corridor growth",
    "ADWRKS 365 supports Hadera businesses with Google and Meta ads, SEO, social, and websites — local Sharon intent and national reach.",
    "Advertising and SEO for businesses in Hadera",
    "Services, retail, and logistics — channels split between coastal Sharon and inland demand.",
    {
      label: "Hadera",
      title: "Hadera — between coast and center",
      paragraphs: [
        "Hadera businesses compete with Sharon and central brands. Sharp offers and geo targeting protect budget.",
        "Online service includes strategy, execution, and transparent reporting.",
      ],
      examples: [
        { title: "Local Sharon", text: "Search and ads for nearby intent." },
        { title: "Wider reach", text: "Gradual expansion when data supports it." },
      ],
      editorialImageAlt: "Digital marketing in Hadera",
    },
    "Hadera",
    { primaryRegionId: "sharon" },
  ),
  "petah-tikva": cityBlock(
    "petah-tikva",
    "Petah Tikva • Gush Dan",
    "Digital marketing in Petah Tikva — Gush Dan competition",
    "ADWRKS 365 supports Petah Tikva businesses with Google and Meta ads, SEO, and websites — high competition requires sharp offers and measurement.",
    "Advertising and SEO for businesses in Petah Tikva",
    "B2B, services, and retail — separate local Gush Dan vs national tracks.",
    {
      label: "Petah Tikva",
      title: "Petah Tikva — dense market, clear positioning",
      paragraphs: [
        "Gush Dan CPC is high. We focus keywords, landing pages, and negatives on what converts.",
        "Fully remote guidance with direct communication.",
      ],
      examples: [
        { title: "Gush Dan local", text: "Geo and message for nearby clients." },
        { title: "National", text: "Separate budget when offer is not city-bound." },
      ],
      editorialImageAlt: "Digital marketing in Petah Tikva",
    },
    "Petah Tikva",
    { primaryRegionId: "center" },
  ),
  "rishon-lezion": cityBlock(
    "rishon-lezion",
    "Rishon LeZion • Gush Dan",
    "Digital marketing in Rishon LeZion — large-city local and national",
    "ADWRKS 365 supports Rishon LeZion businesses with Google and Meta ads, SEO, social, and websites — for Israel's fourth-largest city and national clients.",
    "Advertising and SEO for businesses in Rishon LeZion",
    "Industry, services, and ecommerce — channel mix by audience and service radius.",
    {
      label: "Rishon LeZion",
      title: "Scale city — precise geo and message",
      paragraphs: [
        "Large cities need neighborhood and intent split, not one generic campaign.",
        "Measurement shows which zones and channels return quality leads.",
      ],
      examples: [
        { title: "City zones", text: "Campaigns by area when service differs." },
        { title: "National sales", text: "National track with local competition managed." },
      ],
      editorialImageAlt: "Digital marketing in Rishon LeZion",
    },
    "Rishon LeZion",
    { primaryRegionId: "center" },
  ),
  holon: cityBlock(
    "holon",
    "Holon • Gush Dan",
    "Digital marketing in Holon — Gush Dan services and retail",
    "ADWRKS 365 supports Holon businesses with Google and Meta ads, SEO, and websites — local presence beside Tel Aviv metro competition.",
    "Advertising and SEO for businesses in Holon",
    "Services, culture, and retail — messaging that explains who you serve in Holon and beyond.",
    {
      label: "Holon",
      title: "Holon — local identity in a crowded metro",
      paragraphs: [
        "Metro competition requires clear differentiation and tight geo targeting.",
        "Remote guidance keeps optimization continuous.",
      ],
      examples: [
        { title: "Local Holon", text: "Maps and search for city intent." },
        { title: "Metro reach", text: "Expanded radius only when profitable." },
      ],
      editorialImageAlt: "Digital marketing in Holon",
    },
    "Holon",
    { primaryRegionId: "center" },
  ),
  "bat-yam": cityBlock(
    "bat-yam",
    "Bat Yam • Gush Dan coast",
    "Digital marketing in Bat Yam — coastal local marketing",
    "ADWRKS 365 supports Bat Yam businesses with Google and Meta ads, SEO, and websites — coastal local intent with optional national reach.",
    "Advertising and SEO for businesses in Bat Yam",
    "Services, retail, and hospitality — seasonal and resident audiences handled separately.",
    {
      label: "Bat Yam",
      title: "Coastal city — residents and metro spillover",
      paragraphs: [
        "Bat Yam sits beside intense Tel Aviv competition — local messaging and geo protect relevance.",
        "Campaigns can expand when measurement shows profitable zones.",
      ],
      examples: [
        { title: "Coastal local", text: "Search intent for Bat Yam services." },
        { title: "Seasonal demand", text: "Adjust creative and budget by season." },
      ],
      editorialImageAlt: "Digital marketing in Bat Yam",
    },
    "Bat Yam",
    { primaryRegionId: "center" },
  ),
  "kfar-saba": cityBlock(
    "kfar-saba",
    "Kfar Saba • Sharon",
    "Digital marketing in Kfar Saba — Sharon residential and B2B",
    "ADWRKS 365 supports Kfar Saba businesses with Google and Meta ads, SEO, social, and websites — Sharon local and center-adjacent demand.",
    "Advertising and SEO for businesses in Kfar Saba",
    "Professional services, retail, and tech — split Sharon local vs broader audiences.",
    {
      label: "Kfar Saba",
      title: "Kfar Saba — Sharon hub with center proximity",
      paragraphs: [
        "Businesses serve Sharon residents and sometimes Gush Dan clients — budgets should reflect that split.",
        "Online guidance with full transparency on performance.",
      ],
      examples: [
        { title: "Sharon local", text: "Local SEO and paid search." },
        { title: "Center clients", text: "Separate track when you serve Gush Dan." },
      ],
      editorialImageAlt: "Digital marketing in Kfar Saba",
    },
    "Kfar Saba",
    { primaryRegionId: "sharon" },
  ),
  raanana: cityBlock(
    "raanana",
    "Ra'anana • Sharon",
    "Digital marketing in Ra'anana — tech and services",
    "ADWRKS 365 supports Ra'anana businesses with Google and Meta ads, SEO, and websites — B2B and consumer audiences with lead-quality focus.",
    "Advertising and SEO for businesses in Ra'anana",
    "Tech, services, and retail — campaigns tuned to high-expectation Sharon audiences.",
    {
      label: "Ra'anana",
      title: "Ra'anana — quality leads over raw volume",
      paragraphs: [
        "Competition favors clear positioning and conversion-ready pages.",
        "Reporting highlights cost per qualified lead, not clicks alone.",
      ],
      examples: [
        { title: "B2B", text: "Search and content for considered purchases." },
        { title: "Local services", text: "Geo focus for nearby demand." },
      ],
      editorialImageAlt: "Digital marketing in Ra'anana",
    },
    "Ra'anana",
    { primaryRegionId: "sharon" },
  ),
  "beer-sheva": cityBlock(
    "beer-sheva",
    "Beer Sheva • Negev",
    "Digital marketing in Beer Sheva — Negev hub",
    "ADWRKS 365 supports Beer Sheva businesses with Google and Meta ads, SEO, social, and websites — southern hub with multi-town and national reach.",
    "Advertising and SEO for businesses in Beer Sheva",
    "Academia, services, and industry — marketing across the Negev and nationwide.",
    {
      label: "Beer Sheva",
      title: "Negev capital — regional and national",
      paragraphs: [
        "Operators serve Beer Sheva, nearby towns, or the whole country — separate tracks when intent differs.",
        "Remote service fits southern businesses that want national-grade expertise online.",
      ],
      examples: [
        { title: "Negev regional", text: "Geo lists aligned to service towns." },
        { title: "National", text: "National messaging when sales support it." },
      ],
      editorialImageAlt: "Digital marketing in Beer Sheva",
    },
    "Beer Sheva",
    { primaryRegionId: "south" },
  ),
  ashdod: cityBlock(
    "ashdod",
    "Ashdod • South coast",
    "Digital marketing in Ashdod — port city and regional south",
    "ADWRKS 365 supports Ashdod businesses with Google and Meta ads, SEO, and websites — coastal south with logistics and national angles.",
    "Advertising and SEO for businesses in Ashdod",
    "Logistics, services, and retail — local south plus national when shipping allows.",
    {
      label: "Ashdod",
      title: "Ashdod — industry, coast, and national clients",
      paragraphs: [
        "Port-city businesses often mix local service with national distribution. Campaigns follow that mix.",
        "Measurement ties spend to inquiries and sales, not traffic alone.",
      ],
      examples: [
        { title: "Local south", text: "Search for Ashdod and nearby towns." },
        { title: "National logistics", text: "Ads by delivery and service zone." },
      ],
      editorialImageAlt: "Digital marketing in Ashdod",
    },
    "Ashdod",
    { primaryRegionId: "south" },
  ),
  ashkelon: cityBlock(
    "ashkelon",
    "Ashkelon • South coast",
    "Digital marketing in Ashkelon — southern coastal marketing",
    "ADWRKS 365 supports Ashkelon businesses with Google and Meta ads, SEO, and websites — seasonal coastal demand and year-round local services.",
    "Advertising and SEO for businesses in Ashkelon",
    "Retail, services, and tourism — balance seasonal peaks with stable local demand.",
    {
      label: "Ashkelon",
      title: "Coastal south — seasonality and local base",
      paragraphs: [
        "Coastal campaigns adjust for season without losing year-round local leads.",
        "Geo targeting prevents spend drift to towns you do not serve.",
      ],
      examples: [
        { title: "Year-round local", text: "Core campaigns for resident intent." },
        { title: "Seasonal peaks", text: "Budget and creative shifts when demand rises." },
      ],
      editorialImageAlt: "Digital marketing in Ashkelon",
    },
    "Ashkelon",
    { primaryRegionId: "south" },
  ),
};

export function getWave3PilotPageContentEn(id: Wave3PilotCityIdEn): LocationPilotPageContent {
  return assemblePilotPageContentEn(WAVE3_LOCALS[id]);
}

export function isWave3PilotCityIdEn(id: string): id is Wave3PilotCityIdEn {
  return (WAVE3_IDS as readonly string[]).includes(id);
}