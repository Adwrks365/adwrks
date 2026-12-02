export type Wave3FaqItem = { q: string; a: string };

function wave3Faq(city: string, region: string): Wave3FaqItem[] {
  return [
    {
      q: `How much should a business in ${city} spend on digital marketing?`,
      a: `It varies by category and competition in ${region}. Discovery defines a sensible Google/Meta range and when SEO should lead.`,
    },
    {
      q: `Do you only serve ${city}?`,
      a: "No — we work nationwide online. This page reflects local audience and competition context for " + city + ".",
    },
    {
      q: `How fast can Google Ads work in ${city}?`,
      a: "Often within days with a clear offer and landing page. SEO takes longer — expectations are set per channel.",
    },
    {
      q: `How do you avoid wasting budget around ${city}?`,
      a: "Geo targeting, negatives, and separate messages when local vs national intent differs.",
    },
    {
      q: `Can marketing run fully remotely for ${city} businesses?`,
      a: "Yes — strategy, campaigns, and reporting are online, suited to " + region + ".",
    },
    {
      q: `When should SEO join paid search in ${city}?`,
      a: "When local search volume justifies long-term presence alongside campaigns that bring immediate leads.",
    },
    {
      q: `How do you measure leads from ${city}?`,
      a: "Forms, calls, and CRM hooks tied to source and campaign — monthly review of cost per quality lead.",
    },
    {
      q: `How is marketing in ${city} different from a wider regional strategy?`,
      a: `We focus this plan on customers and competition in ${city}. If you serve several towns in ${region}, we build separate tracks with geo targeting and measurement.`,
    },
  ];
}

export const WAVE3_PILOT_FAQ = {
  akko: wave3Faq("Akko", "the north"),
  afula: wave3Faq("Afula", "the Jezreel Valley"),
  hadera: wave3Faq("Hadera", "the Sharon"),
  "petah-tikva": wave3Faq("Petah Tikva", "Gush Dan"),
  "rishon-lezion": wave3Faq("Rishon LeZion", "Gush Dan"),
  holon: wave3Faq("Holon", "Gush Dan"),
  "bat-yam": wave3Faq("Bat Yam", "Gush Dan"),
  "kfar-saba": wave3Faq("Kfar Saba", "the Sharon"),
  raanana: wave3Faq("Ra'anana", "the Sharon"),
  "beer-sheva": wave3Faq("Beer Sheva", "the south"),
  ashdod: wave3Faq("Ashdod", "the south"),
  ashkelon: wave3Faq("Ashkelon", "the south"),
} as const satisfies Record<string, readonly Wave3FaqItem[]>;