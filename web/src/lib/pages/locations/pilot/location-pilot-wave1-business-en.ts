import type { PilotIconName } from "@/components/locations/pilot/PilotIcon";

export type Wave1BusinessItem = { title: string; text: string; icon: PilotIconName };

const BUSINESS_TITLES = [
  "Local businesses",
  "Companies & service providers",
  "Online stores",
  "Trades & professionals",
  "New businesses",
  "Established businesses",
] as const;

const BUSINESS_ICONS: PilotIconName[] = ["local", "company", "store", "pro", "new", "growth"];

function wave1Business(place: string, areaNote: string): Wave1BusinessItem[] {
  return [
    {
      title: BUSINESS_TITLES[0],
      text: `Visibility and leads in ${place} — geo targeting and messaging that match your real service radius in ${areaNote}.`,
      icon: BUSINESS_ICONS[0],
    },
    {
      title: BUSINESS_TITLES[1],
      text: `Campaigns and reporting split between local ${place} demand and nationwide clients when you serve beyond the city.`,
      icon: BUSINESS_ICONS[1],
    },
    {
      title: BUSINESS_TITLES[2],
      text: `Shipping and conversion focus — ads by delivery zones, not just the word “${place}" in every headline.`,
      icon: BUSINESS_ICONS[2],
    },
    {
      title: BUSINESS_TITLES[3],
      text: `Search and Maps presence by travel radius around ${place} and ${areaNote}.`,
      icon: BUSINESS_ICONS[3],
    },
    {
      title: BUSINESS_TITLES[4],
      text: `First measurable channel in ${place}: site, tracking, and a starter campaign sized to budget.`,
      icon: BUSINESS_ICONS[4],
    },
    {
      title: BUSINESS_TITLES[5],
      text: `Optimize spend between local ${place} leads and national demand — scale what converts.`,
      icon: BUSINESS_ICONS[5],
    },
  ];
}

export const WAVE1_PILOT_BUSINESS = {
  karmiel: wave1Business("Karmiel", "the Galilee"),
  haifa: wave1Business("Haifa", "the Haifa metro"),
  netanya: wave1Business("Netanya", "the Sharon"),
  herzliya: wave1Business("Herzliya", "the Sharon"),
  jerusalem: wave1Business("Jerusalem", "Jerusalem and surrounds"),
  "ramat-gan": wave1Business("Ramat Gan", "Gush Dan"),
} as const satisfies Record<string, readonly Wave1BusinessItem[]>;