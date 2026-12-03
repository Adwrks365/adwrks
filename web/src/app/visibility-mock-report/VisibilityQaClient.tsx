"use client";

import { BusinessVisibilityResults } from "@/components/tools/BusinessVisibilityResults";
import type { BusinessVisibilityReport } from "@/lib/business-visibility/types";
import type { SiteCheckCopy } from "@/lib/pages/site-check/copy";
import type { SiteCheckReport } from "@/lib/site-check/types";
import { plainHealthLines } from "@/lib/site-check/plain-health-lines";

type Props = {
  locale: "he" | "en";
  copy: SiteCheckCopy;
  report: BusinessVisibilityReport;
};

export function VisibilityQaClient({ locale, copy, report }: Props) {
  const siteReport = {
    ok: true,
    businessProfile: report.profile,
    inputUrl: report.profile.homeUrl,
    inputLabel: report.profile.domain,
    homeUrl: report.profile.homeUrl,
    scopeLine: "QA",
    checksLine: "QA",
    topicSummaries: [],
    auditScore: { score: 82, metrics: [] },
    imageProbeStats: { imagesProbed: 0, pagesWithImages: 0, loadedOk: 0, broken: 0, unverified: 0 },
    siteKind: "service",
    pageTypeSummary: "",
    businessInsights: [],
    storeSnapshot: null,
    suggestedSearchPhrases: [],
    metrics: { contentScanned: 3, contentPlanned: 3, findingsCount: 0, brokenLinksVerified: 0 },
    partialScan: false,
    partialHeadline: null,
    pagesPlanned: 3,
    pagesScanned: 3,
    durationMs: 1200,
    pages: [],
    partialNote: null,
    findings: [],
    clearTitle: null,
    positiveObservations: [],
    clearNote: null,
    limitNote: "",
    leadNote: "QA",
  } satisfies SiteCheckReport;
  return (
    <BusinessVisibilityResults
      locale={locale}
      copy={copy}
      siteReport={siteReport}
      profile={report.profile}
      visibility={report}
      visibilityStatus="ready"
      visibilityError=""
      onRunVisibility={() => {}}
      siteHealth={
        <ul className="site-check-plain-health">
          {plainHealthLines(siteReport, locale).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      }
    />
  );
}