export type Wave1FaqItem = { q: string; a: string };

function wave1Faq(city: string, area: string): Wave1FaqItem[] {
  return [
    {
      q: `What is a realistic starting budget for digital marketing in ${area}?`,
      a: `It depends on category, competition, and goals. In discovery we outline sensible Google Ads and Meta ranges for ${city} and nearby towns, and when SEO should lead — without a one-size-fits-all number.`,
    },
    {
      q: "How soon can Google Ads bring inquiries?",
      a: "Often within days when the offer and landing page are clear. SEO takes months — we separate expectations per channel early on.",
    },
    {
      q: `Do you only work with businesses in ${city}?`,
      a: "No. We support clients nationwide online. This page reflects competition and audience patterns relevant to " + city + " and " + area + ".",
    },
    {
      q: `How do you build marketing for ${city} and surrounding towns?`,
      a: `We start from your true service areas — ${city}, nearby towns, or national clients. Separate messages, geo targets, and content so spend does not drift to irrelevant searches.`,
    },
    {
      q: `How can we expand advertising beyond ${city}?`,
      a: "Add regions gradually with separate ads or landing pages when the message differs. That way you grow without losing control of cost per lead.",
    },
    {
      q: `How should a small business in ${area} allocate ad spend?`,
      a: "Usually one channel with a measurable goal — paid search or local SEO — then scale only after quality leads appear. Focus beats spreading across every platform.",
    },
    {
      q: `Can we get marketing support without in-person meetings in ${city}?`,
      a: "Yes. Planning, execution, reporting, and calls are online — ideal for businesses in " + area + " that want expertise without travel time.",
    },
    {
      q: "When should SEO and paid search run together?",
      a: `When local search intent is strong, paid brings speed and organic builds long-term presence. In ${area}, the right mix reduces reliance on ads alone.`,
    },
  ];
}

export const WAVE1_PILOT_FAQ = {
  karmiel: wave1Faq("Karmiel", "the Galilee"),
  haifa: wave1Faq("Haifa", "Haifa and the Krayot"),
  netanya: wave1Faq("Netanya", "the Sharon"),
  herzliya: wave1Faq("Herzliya", "the Sharon"),
  jerusalem: wave1Faq("Jerusalem", "Jerusalem"),
  "ramat-gan": wave1Faq("Ramat Gan", "Gush Dan"),
} as const satisfies Record<string, readonly Wave1FaqItem[]>;