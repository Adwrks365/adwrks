import type { PilotIconName } from "@/components/locations/pilot/PilotIcon";

export type Wave2BusinessItem = { title: string; text: string; icon: PilotIconName };

export const WAVE2_PILOT_BUSINESS = {
  north: [
    { title: "Local businesses", text: "Exposure in a specific northern town — radii and copy for residents in the area.", icon: "local" },
    { title: "Companies & service providers", text: "Service across several Galilee towns — separate campaigns per service zone.", icon: "company" },
    { title: "Online stores", text: "Shipping to the north and nationwide — ads by real delivery zones.", icon: "store" },
    { title: "Trades & professionals", text: "Search presence by city and radius — without paying for leads outside the Galilee.", icon: "pro" },
    { title: "New businesses", text: "A first northern-focused channel with a measurable goal before going national.", icon: "new" },
    { title: "Established businesses", text: "Balance local northern leads with national reach — budget follows conversion.", icon: "growth" },
  ],
  krayot: [
    { title: "Local businesses", text: "Split between Kiryat Ata, Motzkin, Bialik, and Yam — copy matched to service radius.", icon: "local" },
    { title: "Companies & service providers", text: "Krayot and Haifa metro — separate local vs metro campaigns.", icon: "company" },
    { title: "Online stores", text: "Local vs national sales — budget split by where deals close.", icon: "store" },
    { title: "Trades & professionals", text: "Channel mix by city and neighborhood, including Haifa neighborhoods and service zones you cover.", icon: "pro" },
    { title: "New businesses", text: "Test message in one Krayot city before widening geography.", icon: "new" },
    { title: "Established businesses", text: "Cut wasted spend on irrelevant searches between Krayot towns.", icon: "growth" },
  ],
  sharon: [
    { title: "Local businesses", text: "Leads from Netanya, Kfar Saba, or another Sharon city — by real service map.", icon: "local" },
    { title: "Companies & service providers", text: "Several Sharon cities plus central clients — separate budget and message.", icon: "company" },
    { title: "Online stores", text: "Sharon vs center audiences — conversion tracking by region.", icon: "store" },
    { title: "Trades & professionals", text: "SEO and ads for city + wider Sharon without irrelevant distance traffic.", icon: "pro" },
    { title: "New businesses", text: "Start in a few Sharon cities before scaling spend.", icon: "new" },
    { title: "Established businesses", text: "Seasonal optimization — important on the Sharon coast.", icon: "growth" },
  ],
  center: [
    { title: "Local businesses", text: "Gush Dan: split between neighboring cities and neighborhoods with local-fit messaging.", icon: "local" },
    { title: "Companies & service providers", text: "B2B and services in multiple center cities — campaigns and reporting per town.", icon: "company" },
    { title: "Online stores", text: "Grow from one center city to national reach at a controlled pace.", icon: "store" },
    { title: "Trades & professionals", text: "High competition in the center — keywords and channels with lead-quality tracking.", icon: "pro" },
    { title: "New businesses", text: "Tight geo focus before widening audience in Gush Dan.", icon: "new" },
    { title: "Established businesses", text: "Increase budget only on channels and zones that return quality leads.", icon: "growth" },
  ],
  south: [
    { title: "Local businesses", text: "Ads by city or cluster in the south — no spend outside the service map.", icon: "local" },
    { title: "Companies & service providers", text: "Beer Sheva, Ashdod, and neighbors — separate messages when offer differs.", icon: "company" },
    { title: "Online stores", text: "Local south sales plus nationwide shipping — budget by region.", icon: "store" },
    { title: "Trades & professionals", text: "Maps and paid search by radius with call tracking.", icon: "pro" },
    { title: "New businesses", text: "Measurable southern base before expanding to the center or nationwide.", icon: "new" },
    { title: "Established businesses", text: "Reduce waste on clicks from cities you do not serve.", icon: "growth" },
  ],
  "jerusalem-area": [
    { title: "Local businesses", text: "Jerusalem as hub plus surrounding towns by service radius.", icon: "local" },
    { title: "Companies & service providers", text: "Diverse audiences in the area — separate messages by segment.", icon: "company" },
    { title: "Online stores", text: "Jerusalem focus with wider service zones in one tracking setup.", icon: "store" },
    { title: "Trades & professionals", text: "Channels by inquiry type — search, referrals, and professional content.", icon: "pro" },
    { title: "New businesses", text: "Clear line between Jerusalem city marketing vs wider area reach.", icon: "new" },
    { title: "Established businesses", text: "Expand geography only when capacity and tracking support it.", icon: "growth" },
  ],
} as const satisfies Record<string, readonly Wave2BusinessItem[]>;