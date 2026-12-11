export type SiteCheckLocale = "he" | "en";

export type ParsedLink = {
  href: string;
  text: string;
  inNav: boolean;
};

export type ParsedPage = {
  title: string;
  metaDescription: string;
  robots: string;
  h1: string[];
  navLinks: ParsedLink[];
  links: ParsedLink[];
  hasForm: boolean;
  /** True when at least one form has label, aria-label, or placeholder on inputs. */
  formHasAccessibleLabels: boolean;
  /** Public contact emails (mailto, visible text, JSON-LD — not arbitrary JS). */
  contactEmails: string[];
  hasMailtoLink: boolean;
  hasPurchaseCta: boolean;
  telHrefs: string[];
  hasWhatsapp: boolean;
  /** Plain-text phones shown in a contact context (not demo widgets). */
  contactPhones: string[];
  /** Leading content images (not icons/trackers). */
  heroImages: string[];
  visibleTextLength: number;
};

export type PositiveObservation = {
  text: string;
};

export type ScanPageStatus = "ok" | "failed" | "thin";

export type ScannedPage = {
  url: string;
  label: string;
  role: "home" | "inner";
  status: ScanPageStatus;
};

export type BusinessInsight = {
  headline: string;
  detail: string;
  recommendedStep: string;
  why: string;
  exampleUrl?: string;
  relatedPageUrl?: string;
  affectedPages?: number;
  pointFix: boolean;
};

export type StoreCheckedPage = {
  url: string;
  label: string;
};

export type StoreSnapshot = {
  productsScanned: number;
  categoriesScanned: number;
  productsWithPurchaseCta: number;
  productsMissingH1: number;
  categoriesMissingH1: number;
  productsChecked: StoreCheckedPage[];
  categoriesChecked: StoreCheckedPage[];
  categoryReachableFromNav: boolean | null;
  productReachableFromCategory: boolean | null;
  navEvidence: string | null;
  coverageNote: string | null;
  recommendationBasis: string | null;
};

export type SiteCheckFinding = {
  pageLabel: string;
  pageUrl: string;
  observation: string;
  /** Short practical next step for the site owner. */
  recommendedStep: string;
  why: string;
};

export type SiteCheckTopicId = "seo" | "links" | "images";
export type SiteCheckTopicTone = "ok" | "warn" | "neutral" | "skipped";

export type ImageProbeStats = {
  imagesProbed: number;
  pagesWithImages: number;
  loadedOk: number;
  broken: number;
  unverified: number;
};

export type SiteCheckTopicSummary = {
  id: SiteCheckTopicId;
  detail: string;
  tone: SiteCheckTopicTone;
};

export type SuggestedSearchPhrase = {
  text: string;
  source: string;
  slot?: "core" | "commercial" | "specific";
  label?: string;
};

export type SiteCheckSummaryMetrics = {
  contentScanned: number;
  contentPlanned: number;
  findingsCount: number;
  brokenLinksVerified: number;
};

export type SiteCheckAuditMetric = {
  id: "title" | "description" | "h1" | "indexing" | "links" | "images" | "purchase" | "contact";
  passed: number;
  verified: number;
};

export type SiteCheckAuditScore = {
  score: number;
  metrics: SiteCheckAuditMetric[];
};

/** Per-page SEO fields for professional audit display (no invented data). */
export type SiteCheckSeoPageRow = {
  url: string;
  label: string;
  scanStatus: ScanPageStatus;
  title: string;
  metaDescription: string;
  h1: string;
  robots: string;
  readable: boolean;
};

export type SiteCheckReport = {
  ok: true;
  /** Inferred business context for visibility checks (same scan). */
  businessProfile?: import("../business-visibility/types").BusinessProfile;
  inputUrl: string;
  /** Readable host/path label (IDN decoded). */
  inputLabel: string;
  homeUrl: string;
  scopeLine: string;
  /** Short list of checks run (technical details). */
  checksLine: string;
  topicSummaries: SiteCheckTopicSummary[];
  auditScore: SiteCheckAuditScore | null;
  imageProbeStats: ImageProbeStats;
  siteKind: import("./site-kind").SiteKind;
  pageTypeSummary: string;
  businessInsights: BusinessInsight[];
  storeSnapshot: StoreSnapshot | null;
  suggestedSearchPhrases: SuggestedSearchPhrase[];
  metrics: SiteCheckSummaryMetrics;
  partialScan: boolean;
  partialHeadline: string | null;
  pagesPlanned: number;
  pagesScanned: number;
  durationMs: number;
  pages: ScannedPage[];
  seoPageRows?: SiteCheckSeoPageRow[];
  partialNote: string | null;
  findings: SiteCheckFinding[];
  /** Shown when no priority findings — headline for the clear state. */
  clearTitle: string | null;
  positiveObservations: PositiveObservation[];
  clearNote: string | null;
  limitNote: string;
  /** Exact text stored with the lead. Matches the lines shown on screen. */
  leadNote: string;
};
