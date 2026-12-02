import type { PilotIconName } from "@/components/locations/pilot/PilotIcon";

export type Wave3BusinessItem = { title: string; text: string; icon: PilotIconName };

const TITLES = [
  "Local businesses",
  "Companies & service providers",
  "Online stores",
  "Trades & professionals",
  "New businesses",
  "Established businesses",
] as const;
const ICONS: PilotIconName[] = ["local", "company", "store", "pro", "new", "growth"];

function wave3Business(city: string, angle: string): Wave3BusinessItem[] {
  return [
    { title: TITLES[0], text: `Local visibility in ${city} — ${angle}`, icon: ICONS[0] },
    { title: TITLES[1], text: `B2B and services in ${city} with split local vs national campaigns.`, icon: ICONS[1] },
    { title: TITLES[2], text: `Ecommerce shipping and ads tuned to ${city} and delivery zones.`, icon: ICONS[2] },
    { title: TITLES[3], text: `Search and Maps when prospects look for providers in ${city}.`, icon: ICONS[3] },
    { title: TITLES[4], text: `Launch one measurable channel in ${city} before scaling spend.`, icon: ICONS[4] },
    { title: TITLES[5], text: `Optimize multi-channel spend around ${city} based on lead quality.`, icon: ICONS[5] },
  ];
}

export const WAVE3_PILOT_BUSINESS = {
  akko: wave3Business("Akko", "tourism vs residents in separate messages"),
  afula: wave3Business("Afula", "Jezreel Valley geo targeting"),
  hadera: wave3Business("Hadera", "Sharon corridor local and coastal audiences"),
  "petah-tikva": wave3Business("Petah Tikva", "Gush Dan competition with sharp offers"),
  "rishon-lezion": wave3Business("Rishon LeZion", "large-city local vs national tracks"),
  holon: wave3Business("Holon", "Gush Dan neighborhoods and service radius"),
  "bat-yam": wave3Business("Bat Yam", "coastal local intent beside Tel Aviv metro"),
  "kfar-saba": wave3Business("Kfar Saba", "Sharon residential and B2B mix"),
  raanana: wave3Business("Ra'anana", "tech and services audience split"),
  "beer-sheva": wave3Business("Beer Sheva", "Negev hub with multi-town radius"),
  ashdod: wave3Business("Ashdod", "port city local and national logistics"),
  ashkelon: wave3Business("Ashkelon", "southern coastal seasonal and local demand"),
} as const satisfies Record<string, readonly Wave3BusinessItem[]>;