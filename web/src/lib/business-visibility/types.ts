import type { SiteKind } from "@/lib/site-check/site-kind";
import type { SearchVisibilityReport } from "@/lib/search-visibility/types";
import type { ReportEmailSnapshot } from "./report-email-snapshot";

export type BusinessVisibilityLocale = "he" | "en";

export type BusinessModel = "local" | "store" | "saas" | "services" | "mixed";

export type EvidenceRef = {
  label: string;
  pageUrl: string;
};

export type BusinessProfile = {
  businessName: string | null;
  domain: string;
  homeUrl: string;
  businessModel: BusinessModel;
  offerings: string[];
  audience: string | null;
  siteLanguages: string[];
  /** Where the business appears to serve customers (inferred). */
  serviceAreas: string[];
  /** Visit-in location when relevant (spa, clinic); office address alone does not imply local service. */
  physicalLocation?: string | null;
  /** Broader audience regions for display only — not extra paid search locations. */
  audienceRegions?: string[];
  /** Market chosen for visibility checks (ISO country or region label). */
  targetMarket: {
    countryCode: string;
    countryLabel: string;
    searchLanguage: string;
    label: string;
  };
  alternateMarkets: { countryCode: string; countryLabel: string; reason: string }[];
  needsMarketConfirmation: boolean;
  marketQuestion: string | null;
  confidence: "high" | "medium" | "low";
  /** When true, UI asks the user to confirm before running visibility. */
  verifyBusinessName?: boolean;
  verifyServiceAreas?: boolean;
  evidence: EvidenceRef[];
};

export type AiQueryKind = "discovery_problem" | "discovery_commercial" | "brand_recognition";

export type AiModelProvider = "openai" | "gemini";

export type AiCitation = {
  title: string;
  url: string;
};

export type AiAnswerVerdict =
  | "mentioned"
  | "site_cited"
  | "competitor_cited"
  | "contradiction"
  | "unverified"
  | "provider_error";

export type AiQueryResult = {
  id: string;
  kind: AiQueryKind;
  query: string;
  provider: AiModelProvider;
  checkedAt: string;
  verdict: AiAnswerVerdict;
  businessMentioned: boolean | null;
  /** Listed, ranked, or explicitly recommended — not only a name drop. */
  businessRecommended?: boolean | null;
  /** In a numbered/bulleted list without explicit recommendation wording. */
  businessListed?: boolean | null;
  officialSiteCited: boolean | null;
  summary: string;
  citations: AiCitation[];
  rawError?: string;
  webSearchUsed?: boolean;
  webSearchCompleted?: boolean;
  verdictReason?: string;
  /** Short excerpt when the business name or domain appears in the answer (diagnostics / consistency). */
  mentionEvidence?: string | null;
};

export type AiDiscoverySummary = {
  answersReceived: number;
  mentionCount: number;
  siteCitedCount: number;
  headline: string;
  detail: string;
};

export type AiBrandSummary = {
  checked: boolean;
  recognized: boolean | null;
  accurateDescription: boolean | null;
  headline: string;
  detail: string;
};

export type PublicProfileStatus =
  | "verified"
  | "site_linked"
  | "needs_verification"
  | "not_found"
  | "blocked";

/** How this external item relates to the checked business. */
export type ExternalPresenceKind =
  | "business_profile"
  | "mention"
  | "inbound_link"
  | "unverified_match";

export type PublicProfileFinding = {
  platform: string;
  url: string | null;
  status: PublicProfileStatus;
  evidence: string;
  presenceKind?: ExternalPresenceKind;
  sourceType?: string;
  /** SERP or article title for web/article mentions. */
  resultTitle?: string | null;
  linkedFromSite?: boolean;
  verifiedInPublicSearch?: boolean;
};

export type DomainAuthorityReport = {
  available: boolean;
  /** DataForSEO rank 0–100 when available. */
  rank?: number | null;
  backlinks?: number | null;
  referringDomains?: number | null;
  dofollow?: number | null;
  nofollow?: number | null;
  /** Referring domains that link only with nofollow (not the same as backlink count). */
  referringDomainsNofollow?: number | null;
  sampleLinks?: { source: string; target: string; dofollow: boolean }[];
  spamScore?: number | null;
  note: string;
  provider?: "dataforseo" | "mock" | "unavailable";
};

export type RichResultsFinding = {
  schemaType: string;
  pageUrl: string;
  status: "ok" | "opportunity" | "unverified";
  detail: string;
};

export type SearchOpportunity = {
  headline: string;
  customerIntent: string;
  pageOrGap: string;
  evidence: string;
  pageUrl?: string;
  volumeNote?: string;
};

export type VisibilityRecommendationPriority = "high" | "medium" | "low";

export type VisibilityRecommendation = {
  title: string;
  priority: VisibilityRecommendationPriority;
  saw: string;
  where: string;
  pageUrl?: string;
  action: string;
};

export type VisibilityUsageSummary = {
  limit: number;
  remaining: number;
  used: number;
};

export type BusinessVisibilityReport = {
  ok: true;
  checkId: string;
  partial: boolean;
  isDemoData: boolean;
  profile: BusinessProfile;
  aiDiscovery: AiDiscoverySummary;
  aiBrand: AiBrandSummary;
  aiQueries: AiQueryResult[];
  googleSearch: SearchVisibilityReport | null;
  googlePhrasesChecked: string[];
  visibilityUsage: VisibilityUsageSummary | null;
  profiles: PublicProfileFinding[];
  possibleProfileMatches: PublicProfileFinding[];
  /** Verified web/article mentions from public search (not social/maps profiles). */
  externalWebMentions: PublicProfileFinding[];
  profilePresenceCounts: {
    linkedFromSite: number;
    verifiedPublicMentions: number;
    possibleMatches: number;
    externalWebMentions: number;
  };
  profilesCoverageNote: string;
  /** At least one public SERP query returned a usable task result. */
  publicProfileSearchCompleted: boolean;
  /** Some public SERP queries succeeded and at least one failed (e.g. business name vs domain). */
  publicProfileSearchPartial: boolean;
  domainAuthority: DomainAuthorityReport | null;
  nameConfusionNote: string | null;
  richResults: RichResultsFinding[];
  /** Signed token for server-side lead binding. */
  leadContextToken: string | null;
  opportunities: SearchOpportunity[];
  primaryInsight: {
    headline: string;
    detail: string;
  };
  recommendations: VisibilityRecommendation[];
  leadAppendix: string;
  technicalPagesLine: string;
  /** Report as emailed — fixed at generation; sending requires the matching signed token. */
  emailSnapshot: ReportEmailSnapshot | null;
  emailToken: string | null;
};

export type BusinessVisibilityError = {
  ok: false;
  message: "invalid_body" | "unavailable" | "daily_limit";
};