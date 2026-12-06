import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { aiAnswerRichBlocks, aiAnswerTeaser } from "@/lib/display/strip-markdown";
import {
  formatAiOverviewStatus,
  formatOrganicRowDisplay,
  organicRowState,
  type OrganicRowState,
} from "@/lib/search-visibility/organic-row-label";
import { describeGoogleAiOverviews } from "./report-summary";
import { displayCitations } from "./citation-label";
import { servicesForDisplay } from "./service-phrases";
import {
  externalWebMentionSourceLabel,
  presenceEvidenceText,
  presencePlatformTitle,
  presenceProfileBadgeTone,
  presenceSourceLabel,
} from "./presence-display";
import { formatMentionEvidenceForDisplay } from "./format-ai-evidence";
import { businessMentionAliases } from "./mention-aliases";
import { recommendationPriorityLabel } from "./report-summary";
import type { BusinessVisibilityLocale, BusinessVisibilityReport } from "./types";

export type FindingTone = "positive" | "opportunity" | "unverified" | "neutral";

export type ReportEmailLink = { label: string; url: string };

/**
 * Everything the emailed report shows, fixed at generation time. The send route accepts this object
 * only with a matching signature, so the email never re-runs providers and can't carry other content.
 */
export type ReportEmailSnapshot = {
  v: 1;
  checkId: string;
  locale: BusinessVisibilityLocale;
  checkedAt: string;
  businessName: string | null;
  domain: string;
  homeUrl: string;
  locationLabel: string | null;
  services: string[];
  summary: string;
  isDemoData: boolean;
  partial: boolean;
  organic: { query: string; tone: FindingTone; text: string; url: string | null }[];
  organicSamplingNote: string | null;
  aiOverviewSummary: string;
  aiOverviews: { query: string; tone: FindingTone; text: string; url: string | null }[];
  openAi: {
    headline: string;
    answers: {
      query: string;
      kind: "discovery" | "brand";
      tone: FindingTone;
      status: string;
      teaser: string;
      evidenceExcerpt: string | null;
      businesses: { name: string | null; detail: string; links: ReportEmailLink[] }[];
      sources: ReportEmailLink[];
    }[];
  } | null;
  profiles: { platform: string; tone: FindingTone; statusLabel: string; text: string; url: string | null }[];
  possibleProfiles: { platform: string; tone: FindingTone; statusLabel: string; text: string; url: string | null }[];
  profileCounts: { linkedFromSite: number; verifiedPublicMentions: number; possibleMatches: number; externalWebMentions: number };
  publicProfileSearchCompleted: boolean;
  publicProfileSearchPartial: boolean;
  externalWebMentions: { source: string; title: string | null; url: string | null }[];
  domainAuthority: {
    available: boolean;
    note: string;
    provider: "dataforseo" | "mock" | "unavailable" | null;
    rank: number | null;
    backlinks: number | null;
    referringDomains: number | null;
    dofollow: number | null;
    nofollow: number | null;
    referringDomainsNofollow: number | null;
    spamScore: number | null;
    sampleLinks: { source: string; target: string; dofollow: boolean }[];
  } | null;
  siteHealth: { score: number | null; pagesLine: string };
  recommendations: { title: string; priority: string; saw: string; action: string; url: string | null }[];
};

const TTL_MS = 1000 * 60 * 60 * 24;

export function organicTone(state: OrganicRowState): FindingTone {
  return state === "found" ? "positive" : state === "not_found" ? "opportunity" : "unverified";
}

export function aiOverviewTone(status: string, missing: boolean): FindingTone {
  if (missing || status === "unverified") return "unverified";
  if (status === "shown_site_cited") return "positive";
  if (status === "shown_site_not_cited") return "opportunity";
  return "neutral";
}

export function mentionTone(mentioned: boolean | null, noAnswer: boolean): FindingTone {
  if (noAnswer || mentioned === null) return "unverified";
  return mentioned ? "positive" : "opportunity";
}

function links(urls: readonly string[], domain: string, locale: BusinessVisibilityLocale): ReportEmailLink[] {
  return displayCitations(
    urls.map((url) => ({ title: "", url })),
    { domain, locale },
  ).map((c) => ({ label: c.label, url: c.url }));
}

export function buildReportEmailSnapshot(
  report: Omit<BusinessVisibilityReport, "emailSnapshot" | "emailToken">,
  site: { healthScore: number | null; locale: BusinessVisibilityLocale },
): ReportEmailSnapshot {
  const locale = site.locale;
  const en = locale === "en";
  const rows = report.googleSearch?.rows ?? [];
  const domain = report.profile.domain;
  const aiAvailable = report.aiQueries.some((q) => !q.rawError && q.summary.trim());

  return {
    v: 1,
    checkId: report.checkId,
    locale,
    checkedAt: report.googleSearch?.checkedAt ?? report.aiQueries[0]?.checkedAt ?? new Date().toISOString(),
    businessName: report.profile.businessName,
    domain,
    homeUrl: report.profile.homeUrl,
    locationLabel: report.googleSearch?.locationLabel ?? null,
    services: servicesForDisplay(report.profile.offerings),
    summary: report.primaryInsight.headline,
    isDemoData: report.isDemoData,
    partial: report.partial,
    organic: rows.map((row) => {
      const d = formatOrganicRowDisplay(row, locale);
      return { query: row.query, tone: organicTone(organicRowState(row)), text: d.text, url: d.url };
    }),
    organicSamplingNote: report.googleSearch?.organicSamplingNote ?? null,
    aiOverviewSummary: rows.length ? describeGoogleAiOverviews(rows, locale) : "",
    aiOverviews: rows.map((row) => ({
      query: row.query,
      tone: aiOverviewTone(row.aiStatus, Boolean(row.partialError)),
      text: row.partialError
        ? en
          ? "No search results for this phrase"
          : "לא התקבלו תוצאות חיפוש לביטוי זה"
        : formatAiOverviewStatus(row.aiStatus, locale),
      url: row.aiCitationUrl ?? null,
    })),
    openAi: aiAvailable
      ? {
          headline: report.aiDiscovery.headline,
          answers: report.aiQueries.map((q) => {
            const noAnswer = Boolean(q.rawError);
            const businesses = noAnswer
              ? []
              : aiAnswerRichBlocks(q.summary)
                  .flatMap((b) => (b.type === "p" ? [] : b.items))
                  .filter((e) => e.name)
                  .slice(0, 6)
                  .map((e) => ({ name: e.name, detail: e.detail, links: links(e.links, domain, locale).slice(0, 2) }));
            const inline = new Set(businesses.flatMap((b) => b.links.map((l) => l.url)));
            return {
              query: q.query,
              kind: q.kind === "brand_recognition" ? ("brand" as const) : ("discovery" as const),
              tone: mentionTone(q.businessMentioned, noAnswer),
              status: noAnswer
                ? en
                  ? "No answer received"
                  : "לא התקבלה תשובה"
                : q.businessMentioned === null
                  ? en
                    ? "Could not be verified"
                    : "לא ניתן היה לאמת"
                  : q.businessMentioned
                    ? en
                      ? "The business was mentioned"
                      : "העסק הוזכר"
                    : en
                      ? "The business was not mentioned"
                      : "העסק לא הוזכר",
              teaser: noAnswer ? "" : aiAnswerTeaser(q.summary, 2),
              evidenceExcerpt: noAnswer
                ? null
                : formatMentionEvidenceForDisplay(
                    q.summary,
                    q.mentionEvidence,
                    businessMentionAliases(report.profile.businessName, domain),
                  ),
              businesses,
              sources: displayCitations(q.citations, { domain, locale })
                .filter((c) => c.kind !== "search" && !inline.has(c.url))
                .slice(0, 5)
                .map((c) => ({ label: c.label, url: c.url })),
            };
          }),
        }
      : null,
    profiles: report.profiles
      .filter((p) => p.status !== "not_found")
      .map((p) => ({
        platform: presencePlatformTitle(p),
        tone: presenceProfileBadgeTone(p) === "positive" ? ("positive" as const) : ("unverified" as const),
        statusLabel: presenceSourceLabel(p, locale),
        text: presenceEvidenceText(p, locale),
        url: p.url,
      })),
    possibleProfiles: report.possibleProfileMatches.map((p) => ({
      platform: presencePlatformTitle(p),
      tone: "unverified" as const,
      statusLabel: presenceSourceLabel(p, locale),
      text: presenceEvidenceText(p, locale),
      url: p.url,
    })),
    profileCounts: report.profilePresenceCounts,
    publicProfileSearchCompleted: report.publicProfileSearchCompleted,
    publicProfileSearchPartial: report.publicProfileSearchPartial,
    externalWebMentions: report.externalWebMentions
      .filter((p) => p.status === "verified")
      .map((p) => ({
        source: externalWebMentionSourceLabel(p, locale),
        title: p.resultTitle?.trim() || null,
        url: p.url,
      })),
    domainAuthority: report.domainAuthority
      ? {
          available: report.domainAuthority.available,
          note: report.domainAuthority.note,
          provider: report.domainAuthority.provider ?? null,
          rank: report.domainAuthority.rank ?? null,
          backlinks: report.domainAuthority.backlinks ?? null,
          referringDomains: report.domainAuthority.referringDomains ?? null,
          dofollow: report.domainAuthority.dofollow ?? null,
          nofollow: report.domainAuthority.nofollow ?? null,
          referringDomainsNofollow: report.domainAuthority.referringDomainsNofollow ?? null,
          spamScore: report.domainAuthority.spamScore ?? null,
          sampleLinks: report.domainAuthority.sampleLinks ?? [],
        }
      : null,
    siteHealth: { score: site.healthScore, pagesLine: report.technicalPagesLine },
    recommendations: report.recommendations.map((r) => ({
      title: r.title,
      priority: recommendationPriorityLabel(r.priority, locale),
      saw: r.saw,
      action: r.action,
      url: r.pageUrl ?? null,
    })),
  };
}

function secret(): string | null {
  return process.env.SITE_CHECK_USAGE_SECRET?.trim() || process.env.LEAD_CONTEXT_SECRET?.trim() || null;
}

/** Key-order independent JSON, so a snapshot that went through the browser hashes the same. */
function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

function snapshotHash(snapshot: ReportEmailSnapshot): string {
  return createHash("sha256").update(stableStringify(snapshot)).digest("base64url");
}

export function signReportEmail(snapshot: ReportEmailSnapshot, now = Date.now()): string | null {
  const key = secret();
  if (!key) return null;
  const body = Buffer.from(
    JSON.stringify({ checkId: snapshot.checkId, hash: snapshotHash(snapshot), exp: now + TTL_MS }),
    "utf8",
  ).toString("base64url");
  return `${body}.${createHmac("sha256", key).update(body).digest("base64url")}`;
}

export function verifyReportEmail(snapshot: ReportEmailSnapshot, token: string, now = Date.now()): boolean {
  const key = secret();
  if (!key || typeof token !== "string" || !token.includes(".")) return false;
  const [body, sig] = token.split(".", 2);
  if (!body || !sig) return false;
  const expected = Buffer.from(createHmac("sha256", key).update(body).digest("base64url"));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
      checkId?: string;
      hash?: string;
      exp?: number;
    };
    if (!payload.exp || now > payload.exp) return false;
    return payload.checkId === snapshot.checkId && payload.hash === snapshotHash(snapshot);
  } catch {
    return false;
  }
}
