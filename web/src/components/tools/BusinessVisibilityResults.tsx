"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { SiteCheckCopy } from "@/lib/pages/site-check/copy";
import { aiAnswersUnavailable } from "@/lib/business-visibility/availability";
import type { BusinessProfile, BusinessVisibilityReport } from "@/lib/business-visibility/types";
import type { SiteCheckReport } from "@/lib/site-check/types";
import {
  formatAiOverviewStatus,
  formatOrganicRowDisplay,
  organicRowState,
} from "@/lib/search-visibility/organic-row-label";
import {
  scoreGoogleAi,
  scoreGoogleOrganic,
  scoreOpenAiDiscovery,
} from "@/lib/business-visibility/visibility-summary-scores";
import { describeGoogleAiOverviews } from "@/lib/business-visibility/report-summary";
import { cleanBusinessName } from "@/lib/business-visibility/clean-business-name";
import { servicesForDisplay } from "@/lib/business-visibility/service-phrases";
import {
  externalWebMentionSourceLabel,
  presenceEvidenceText,
  presencePlatformIcon,
  presencePlatformTitle,
  presenceProfileBadgeTone,
  presenceSourceLabel,
  isGoogleMapsProfileFinding,
} from "@/lib/business-visibility/presence-display";
import { formatMentionEvidenceForDisplay } from "@/lib/business-visibility/format-ai-evidence";
import { businessMentionAliases } from "@/lib/business-visibility/mention-aliases";
import { domainAuthorityExtendedMetricsEnabled } from "@/lib/business-visibility/domain-authority-labels";
import { recommendationPriorityLabel } from "@/lib/business-visibility/report-summary";
import {
  aiOverviewTone,
  mentionTone,
  organicTone,
  type FindingTone,
} from "@/lib/business-visibility/report-email-snapshot";
import { VisibilityPhraseConfirm, type VisibilityRunInput } from "@/components/tools/VisibilityPhraseConfirm";
import { ReportEmailOffer } from "@/components/tools/ReportEmailOffer";
import { displayCitations } from "@/lib/business-visibility/citation-label";
import { aiAnswerRichBlocks, aiAnswerTeaser } from "@/lib/display/strip-markdown";
import {
  businessNameIsSubject,
  collectMentionedBusinessNames,
  segmentBusinessNames,
} from "@/lib/display/highlight-business-names";
import { scrollToVisibilityReport, scrollToVisibilityRunning } from "@/lib/site-check/visibility-scroll";
import {
  backlinkSampleRowLabel,
  backlinkSamplesHeading,
  referringDomainsNofollowLabel,
} from "@/lib/business-visibility/domain-authority-labels";

type Props = {
  locale: "he" | "en";
  copy: SiteCheckCopy;
  siteReport: SiteCheckReport;
  profile: BusinessProfile;
  visibility: BusinessVisibilityReport | null;
  visibilityStatus: "idle" | "confirm" | "running" | "ready" | "error";
  visibilityError: string;
  onRunVisibility: (input: VisibilityRunInput) => void;
  onRetry?: () => void;
  onRequestManualCheck?: () => void;
  confirmDraft?: VisibilityRunInput | null;
  /** Site-health details rendered as section 6 of the report. */
  siteHealth?: ReactNode;
};

const SECTION_IDS = {
  summary: "site-check-summary-title",
  google: "site-check-google-title",
  googleAi: "site-check-google-ai",
  openai: "site-check-ai-title",
  profiles: "site-check-profiles-title",
  health: "site-check-health-title",
  recs: "site-check-recs-title",
} as const;

type SectionKey = keyof typeof SECTION_IDS;

function normBusinessKey(name: string): string {
  return name.replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
}

function AiTextWithBusinessNames({
  text,
  names,
  subjectName,
}: {
  text: string;
  names: string[];
  subjectName: string | null;
}) {
  const subjectKey = subjectName ? normBusinessKey(subjectName) : "";
  const segments = segmentBusinessNames(text, names, subjectKey);
  return (
    <>
      {segments.map((seg, i) =>
        seg.type === "text" ? (
          <span key={i}>{seg.text}</span>
        ) : (
          <strong
            key={i}
            className={`site-check-ai-entry-name${seg.subject ? " site-check-ai-entry-name--subject" : ""}`}
          >
            {seg.text}
          </strong>
        ),
      )}
    </>
  );
}

function toneLabel(tone: FindingTone, en: boolean): string {
  switch (tone) {
    case "positive":
      return en ? "Positive" : "ממצא חיובי";
    case "opportunity":
      return en ? "Opportunity" : "הזדמנות לשיפור";
    case "unverified":
      return en ? "Not verifiable" : "לא ניתן לאמת";
    default:
      return en ? "Info" : "מידע";
  }
}

function StatusBadge({ tone, en }: { tone: FindingTone; en: boolean }) {
  return <span className={`site-check-status site-check-status--${tone}`}>{toneLabel(tone, en)}</span>;
}

function ReportSection({
  id,
  index,
  title,
  preview,
  intro,
  className,
  open,
  onToggle,
  children,
}: {
  id: string;
  index: number;
  title: string;
  preview?: string;
  intro?: ReactNode;
  className?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const panelId = `${id}-panel`;
  return (
    <section
      className={`site-check-report-section site-check-report-accordion${open ? " site-check-report-accordion--open" : ""}${className ? ` ${className}` : ""}`}
    >
      <header className="site-check-report-section-head">
        <button
          type="button"
          className="site-check-report-accordion-trigger"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="site-check-report-section-num" aria-hidden="true">
            {index}
          </span>
          <span className="site-check-report-accordion-titles">
            <span id={id} className="site-check-report-accordion-title">
              {title}
            </span>
            {!open && preview ? (
              <span className="site-check-report-accordion-preview" dir="auto">
                {preview}
              </span>
            ) : null}
          </span>
          <span className="site-check-report-accordion-chevron" aria-hidden="true" />
        </button>
      </header>
      {open ? (
        <div id={panelId} className="site-check-report-accordion-panel" role="region" aria-labelledby={id}>
          {intro ? <div className="site-check-report-section-intro">{intro}</div> : null}
          {children}
        </div>
      ) : null}
    </section>
  );
}

function HealthRing({ score, label }: { score: number; label: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score));
  return (
    <figure className="site-check-health-ring" aria-label={`${label}: ${score} / 100`}>
      <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">
        <circle cx="32" cy="32" r={r} className="site-check-health-ring-track" />
        <circle
          cx="32"
          cy="32"
          r={r}
          className="site-check-health-ring-value"
          strokeDasharray={`${(pct / 100) * c} ${c}`}
          transform="rotate(-90 32 32)"
        />
        <text x="32" y="37" textAnchor="middle" className="site-check-health-ring-num">
          {score}
        </text>
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

function VisibilityRunning({ copy, locale }: { copy: SiteCheckCopy; locale: "he" | "en" }) {
  const en = locale === "en";
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const t = window.setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(t);
  }, []);
  const mm = Math.floor(elapsed / 60);
  const ss = String(elapsed % 60).padStart(2, "0");
  const steps = en
    ? ["Google organic results", "Google AI overviews", "OpenAI answers", "Public business profiles"]
    : ["תוצאות אורגניות בגוגל", "סקירות AI בגוגל", "תשובות OpenAI", "פרופילים ציבוריים של העסק"];
  useLayoutEffect(() => {
    scrollToVisibilityRunning();
    const t = window.setTimeout(() => scrollToVisibilityRunning(), 120);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div
      id="site-check-visibility-running"
      className="site-check-running site-check-running--visibility"
      role="status"
      aria-live="polite"
    >
      <span className="site-check-spinner" aria-hidden="true" />
      <p className="site-check-running-main">{copy.visibilityRunningMain}</p>
      <ul className="site-check-running-steps">
        {steps.map((s) => (
          <li key={s}>
            <span className="site-check-running-dot" aria-hidden="true" />
            {s}
          </li>
        ))}
      </ul>
      <p className="site-check-running-eta">
        {copy.visibilityRunningEta}{" "}
        <span className="site-check-running-elapsed" dir="ltr">
          {mm}:{ss}
        </span>
      </p>
      {elapsed >= 90 ? <p className="site-check-running-slow">{copy.visibilityRunningSlow}</p> : null}
    </div>
  );
}

export function BusinessVisibilityResults({
  locale,
  copy,
  siteReport,
  profile,
  visibility,
  visibilityStatus,
  visibilityError,
  onRunVisibility,
  onRetry,
  onRequestManualCheck,
  confirmDraft,
  siteHealth,
}: Props) {
  const reportEndRef = useRef<HTMLDivElement>(null);
  const quotaExhausted = visibilityStatus === "error" && visibilityError === copy.visibilityLimit;
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>(() => ({
    summary: true,
    google: false,
    googleAi: false,
    openai: false,
    profiles: false,
    health: false,
    recs: false,
  }));

  useLayoutEffect(() => {
    if (!visibility?.checkId) return;
    scrollToVisibilityReport();
    const t = window.setTimeout(() => scrollToVisibilityReport(), 120);
    return () => window.clearTimeout(t);
  }, [visibility?.checkId]);

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const openSectionAndScroll = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: true }));
    requestAnimationFrame(() => {
      document.getElementById(SECTION_IDS[key])?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  if (
    visibilityStatus === "confirm" ||
    (visibilityStatus === "idle" && !visibility) ||
    (visibilityStatus === "error" && !visibility && quotaExhausted)
  ) {
    return (
      <VisibilityPhraseConfirm
        locale={locale}
        copy={copy}
        siteReport={siteReport}
        profile={profile}
        onRun={onRunVisibility}
        quotaError={quotaExhausted ? visibilityError : undefined}
        onRequestManualCheck={onRequestManualCheck}
        confirmDraft={confirmDraft}
        externalPhraseError={visibilityStatus === "confirm" ? visibilityError : undefined}
      />
    );
  }

  if (visibilityStatus === "running") {
    return <VisibilityRunning copy={copy} locale={locale} />;
  }

  if (visibilityStatus === "error" && !visibility) {
    return (
      <ButtonRetry
        locale={locale}
        copy={copy}
        message={visibilityError || copy.errorGeneric}
        onRetry={onRetry}
        showRetry={!quotaExhausted}
        showManualCheck={quotaExhausted}
        onManualCheck={onRequestManualCheck}
      />
    );
  }

  if (!visibility) return null;

  const en = locale === "en";
  const vProfile = visibility.profile ?? profile;
  const reportTitle = cleanBusinessName(vProfile.businessName ?? profile.businessName) ?? siteReport.inputLabel;
  const visibilityErrorBanner = visibilityStatus === "error" ? visibilityError || copy.errorGeneric : null;

  const aiUnavailable = aiAnswersUnavailable(visibility.aiQueries);
  const google = visibility.googleSearch;
  const googleRows = google?.rows ?? [];
  const organicScore = googleRows.length ? scoreGoogleOrganic(googleRows, locale) : null;
  const unverifiedOrganic = googleRows.filter((r) => organicRowState(r) === "unverified").length;
  const aiOverviewScore = googleRows.length ? scoreGoogleAi(googleRows, locale) : null;
  const aiOverviewSentence = googleRows.length ? describeGoogleAiOverviews(googleRows, locale) : "";
  const openAiScore = !aiUnavailable
    ? scoreOpenAiDiscovery(visibility.aiQueries, locale, {
        businessName: vProfile.businessName,
        domain: vProfile.domain,
      })
    : null;
  const siteLinkedProfiles = visibility.profiles.filter((p) => p.linkedFromSite && p.url);
  const hasSiteLinkedMapsProfile = siteLinkedProfiles.some((p) => isGoogleMapsProfileFinding(p));
  const searchOnlyProfiles = visibility.profiles.filter(
    (p) => !p.linkedFromSite && p.url && p.status !== "not_found",
  );
  const possibleProfiles = visibility.possibleProfileMatches ?? [];
  const profileCounts = visibility.profilePresenceCounts;
  const verifiedWebMentions = visibility.externalWebMentions.filter((p) => p.status === "verified");
  const publicSearchCompleted = visibility.publicProfileSearchCompleted;
  const publicSearchPartial = visibility.publicProfileSearchPartial;
  const discoveryRows = visibility.aiQueries.filter((r) => r.kind !== "brand_recognition");
  const brandRow = visibility.aiQueries.find((r) => r.kind === "brand_recognition");
  const missingGoogle = googleRows.filter((r) => r.partialError);
  const missingAi = visibility.aiQueries.filter((r) => r.rawError);
  const services = servicesForDisplay(vProfile.offerings);
  const checkedAt = google
    ? new Date(google.checkedAt).toLocaleString(en ? "en-IL" : "he-IL", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : null;
  const healthScore = siteReport.auditScore?.score;
  const discoveryExplainer = en
    ? discoveryRows.length === 1
      ? "We asked one customer-style question without using the business name."
      : `We asked ${discoveryRows.length === 2 ? "two" : discoveryRows.length} customer-style questions without using the business name.`
    : discoveryRows.length === 1
      ? "שאלנו שאלה אחת של לקוח פוטנציאלי, בלי לציין את שם העסק."
      : `שאלנו ${discoveryRows.length === 2 ? "שתי" : discoveryRows.length} שאלות של לקוחות פוטנציאליים, בלי לציין את שם העסק.`;

  const organicTotal = organicScore?.total ?? 0;
  const organicCard: { tone: FindingTone; value: string | null; text: string } = !organicScore
    ? { tone: "unverified", value: null, text: copy.visibilityGoogleUnavailable }
    : organicTotal === 0
      ? {
          tone: "unverified",
          value: null,
          text:
            unverifiedOrganic > 0
              ? en
                ? "Could not be verified — redirect links"
                : "לא ניתן היה לאמת — קישורי הפניה"
              : en
                ? "No search results for this check"
                : "לא התקבלו תוצאות חיפוש בבדיקה זו",
        }
      : {
          tone: organicScore.found > 0 ? "positive" : "opportunity",
          value: `${organicScore.found}/${organicTotal}`,
          text:
            organicScore.found === 0
              ? en
                ? "Not found in the organic results checked"
                : "לא נמצא בתוצאות האורגניות שנבדקו"
              : en
                ? "Phrases where the site was found"
                : "ביטויים שבהם האתר נמצא",
        };
  const aiOverviewCard: { tone: FindingTone; value: string | null; text: string } =
    aiOverviewScore && aiOverviewScore.total > 0
      ? {
          tone: aiOverviewScore.found > 0 ? "positive" : "opportunity",
          value: `${aiOverviewScore.found}/${aiOverviewScore.total}`,
          text: aiOverviewSentence,
        }
      : { tone: googleRows.length ? "neutral" : "unverified", value: null, text: aiOverviewSentence || copy.visibilityGoogleUnavailable };
  const openAiCard: { tone: FindingTone; value: string | null; text: string; sub?: string } =
    openAiScore && openAiScore.total > 0
      ? {
          tone: openAiScore.found > 0 ? "positive" : "opportunity",
          value: `${openAiScore.found}/${openAiScore.total}`,
          text: en ? "Answers that mentioned the business" : "תשובות שבהן העסק הוזכר",
          sub:
            openAiScore.found === 0
              ? en
                ? `Site cited in ${openAiScore.cited ?? 0} of ${openAiScore.total} · this check only`
                : `האתר צוטט ב־${openAiScore.cited ?? 0} מתוך ${openAiScore.total} · בדיקה זו בלבד`
              : en
                ? `Site cited in ${openAiScore.cited ?? 0} of ${openAiScore.total}`
                : `האתר שימש כמקור ב־${openAiScore.cited ?? 0} מתוך ${openAiScore.total}`,
        }
      : {
          tone: "unverified",
          value: null,
          text: openAiScore ? (en ? "Could not be verified" : "לא ניתן היה לאמת") : copy.visibilityAiUnavailable,
        };

  let sectionIndex = 0;
  const next = () => ++sectionIndex;
  const profilesPreview =
    profileCounts.linkedFromSite + profileCounts.verifiedPublicMentions > 0
      ? en
        ? `${profileCounts.linkedFromSite} linked · ${profileCounts.verifiedPublicMentions} verified in search`
        : `${profileCounts.linkedFromSite} מהאתר · ${profileCounts.verifiedPublicMentions} אומתו בחיפוש`
      : possibleProfiles.length > 0
        ? en
          ? `${possibleProfiles.length} possible matches`
          : `${possibleProfiles.length} התאמות אפשריות`
        : en
          ? "No confirmed profiles"
          : "ללא פרופילים מאומתים";
  const healthPreview =
    typeof healthScore === "number"
      ? en
        ? `Site health ${healthScore}/100`
        : `תקינות האתר ${healthScore}/100`
      : undefined;
  const recsPreview = visibility.recommendations[0]?.title;

  return (
    <div id="site-check-visibility-report" className="site-check-visibility-stack">
      {visibilityErrorBanner ? (
        <p className="site-check-alert site-check-alert--error" role="alert">
          {visibilityErrorBanner}
        </p>
      ) : null}

      <ReportSection
        id={SECTION_IDS.summary}
        index={next()}
        title={en ? "Visibility summary" : "סיכום הנראות של העסק"}
        preview={visibility.primaryInsight.headline}
        open={openSections.summary}
        onToggle={() => toggleSection("summary")}
        className="site-check-report-section--summary"
      >
        <div className="site-check-visibility-hero">
          <div className="site-check-visibility-hero-main">
            <p className="site-check-visibility-hero-kicker">{en ? "Visibility report" : "דוח נראות"}</p>
            <h2 className="site-check-report-title" dir="auto">
              {reportTitle}
            </h2>
            <p className="site-check-visibility-hero-meta">
              <span dir="ltr">{vProfile.domain}</span>
              {google ? (
                <>
                  {" · "}
                  {en ? "Searched from " : "חיפוש מ"}
                  {google.locationLabel}
                </>
              ) : null}
              {checkedAt ? (
                <>
                  {" · "}
                  <span dir="ltr">{checkedAt}</span>
                </>
              ) : null}
            </p>
            <p className="site-check-visibility-hero-summary">{visibility.primaryInsight.headline}</p>
            {services.length > 0 ? (
              <p className="site-check-visibility-services">
                <span>{en ? "What the business offers:" : "מה העסק מציע:"}</span>{" "}
                {services.map((s) => (
                  <span key={s} className="site-check-service-chip" dir="auto">
                    {s}
                  </span>
                ))}
              </p>
            ) : null}
          </div>
          {typeof healthScore === "number" ? (
            <HealthRing score={healthScore} label={en ? "Site health" : "תקינות האתר"} />
          ) : null}
        </div>

        {visibility.isDemoData && <p className="site-check-demo-flag">{copy.visibilityDemoNote}</p>}

        <nav className="site-check-visibility-score-cards" aria-label={en ? "Result summary" : "סיכום התוצאות"}>
          <ScoreCard
            title={en ? "Google organic" : "גוגל אורגני"}
            card={organicCard}
            en={en}
            onOpen={() => openSectionAndScroll("google")}
          />
          <ScoreCard
            title={en ? "Google AI overviews" : "סקירות AI בגוגל"}
            card={aiOverviewCard}
            en={en}
            onOpen={() => openSectionAndScroll("googleAi")}
          />
          <ScoreCard
            title={en ? "OpenAI answers" : "תשובות OpenAI"}
            card={openAiCard}
            en={en}
            onOpen={() => openSectionAndScroll("openai")}
          />
        </nav>

        <p className="site-check-status-legend">
          <span>{en ? "Labels in this report:" : "סימונים בדוח:"}</span> <StatusBadge tone="positive" en={en} />{" "}
          <StatusBadge tone="opportunity" en={en} /> <StatusBadge tone="unverified" en={en} />
        </p>

        {visibility.partial && (missingGoogle.length > 0 || missingAi.length > 0) ? (
          <div className="site-check-partial-missing" role="status">
            <p>
              <strong>{en ? "Results not received (excluded from the counts):" : "תוצאות שלא התקבלו (לא נספרו):"}</strong>
            </p>
            <ul>
              {missingGoogle.map((row) => (
                <li key={row.query} dir="auto">
                  {en ? `Google: “${row.query}” — no search results` : `גוגל: "${row.query}" — לא התקבלו תוצאות חיפוש`}
                </li>
              ))}
              {missingAi.map((row) => (
                <li key={row.id} dir="auto">
                  {en ? `OpenAI: “${row.query}” — no answer received` : `OpenAI: "${row.query}" — לא התקבלה תשובה`}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {visibility.emailSnapshot && visibility.emailToken ? (
          <ReportEmailOffer
            locale={locale}
            snapshot={visibility.emailSnapshot}
            token={visibility.emailToken}
            endRef={reportEndRef}
          />
        ) : null}
      </ReportSection>

      <ReportSection
        id={SECTION_IDS.google}
        index={next()}
        title={copy.visibilitySectionGoogle}
        preview={organicCard.value ? `${organicCard.value} · ${organicCard.text}` : organicCard.text}
        open={openSections.google}
        onToggle={() => toggleSection("google")}
        intro={
          google ? (
            <p className="site-check-visibility-meta-line">
              {copy.visibilitySearchLocationLabel}: {google.locationLabel}
              {" · "}
              {google.languageLabel}
              {" · "}
              {google.device === "mobile" ? copy.visibilityDeviceMobile : copy.visibilityDeviceDesktop}
            </p>
          ) : null
        }
      >
        {google?.organicSamplingNote ? (
          <p className="site-check-visibility-meta-line">{google.organicSamplingNote}</p>
        ) : null}
        {google ? (
          <ul className="site-check-finding-rows">
            {google.rows.map((row) => {
              const organic = formatOrganicRowDisplay(row, locale);
              return (
                <li key={row.query} className="site-check-finding-row">
                  <p className="site-check-finding-row-query" dir="auto">
                    {row.query}
                  </p>
                  <p className="site-check-finding-row-status">
                    <StatusBadge tone={organicTone(organicRowState(row))} en={en} />
                    <span>{organic.text}</span>
                    {organic.url ? (
                      <a href={organic.url} className="site-check-inline-link" target="_blank" rel="noopener noreferrer">
                        {en ? "View page" : "לעמוד"}
                      </a>
                    ) : null}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="site-check-visibility-meta-line">{copy.visibilityGoogleUnavailable}</p>
        )}
      </ReportSection>

      <ReportSection
        id={SECTION_IDS.googleAi}
        index={next()}
        title={en ? "Google AI overviews" : "סקירות AI בגוגל"}
        preview={aiOverviewCard.value ? `${aiOverviewCard.value} · ${aiOverviewSentence}` : aiOverviewSentence || undefined}
        open={openSections.googleAi}
        onToggle={() => toggleSection("googleAi")}
        intro={aiOverviewSentence ? <p>{aiOverviewSentence}</p> : null}
      >
        {google ? (
          <ul className="site-check-finding-rows">
            {google.rows.map((row) => (
              <li key={row.query} className="site-check-finding-row">
                <p className="site-check-finding-row-query" dir="auto">
                  {row.query}
                </p>
                <p className="site-check-finding-row-status">
                  <StatusBadge tone={aiOverviewTone(row.aiStatus, Boolean(row.partialError))} en={en} />
                  <span>
                    {row.partialError
                      ? en
                        ? "No search results for this phrase"
                        : "לא התקבלו תוצאות חיפוש לביטוי זה"
                      : formatAiOverviewStatus(row.aiStatus, locale)}
                  </span>
                  {row.aiCitationUrl ? (
                    <a href={row.aiCitationUrl} className="site-check-inline-link" target="_blank" rel="noopener noreferrer">
                      {en ? "Cited page" : "העמוד שצוטט"}
                    </a>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="site-check-visibility-meta-line">{copy.visibilityGoogleUnavailable}</p>
        )}
      </ReportSection>

      <ReportSection
        id={SECTION_IDS.openai}
        index={next()}
        title={copy.visibilitySectionOpenAi}
        preview={openAiCard.value ? `${openAiCard.value} · ${openAiCard.text}` : openAiCard.text}
        open={openSections.openai}
        onToggle={() => toggleSection("openai")}
      >
        {!aiUnavailable ? (
          <>
            <h4 className="site-check-ai-subsection">{copy.visibilityDiscoveryTitle}</h4>
            <p className="site-check-ai-discovery-note">{discoveryExplainer}</p>
            <p className="site-check-ai-discovery">{visibility.aiDiscovery.headline}</p>
            {visibility.aiDiscovery.detail ? (
              <p className="site-check-ai-discovery-note">{visibility.aiDiscovery.detail}</p>
            ) : null}
            <ul className="site-check-ai-query-list site-check-detail-cards">
              {discoveryRows.map((row) => (
                <AiQueryCard
                  key={row.id}
                  row={row}
                  locale={locale}
                  domain={vProfile.domain}
                  businessName={reportTitle}
                  copy={copy}
                  isDiscovery
                />
              ))}
            </ul>
            {brandRow ? (
              <div className="site-check-visibility-ai-brand">
                <h4 className="site-check-ai-subsection">{copy.visibilitySectionBrandTitle}</h4>
                <p className="site-check-ai-discovery-note">
                  {en
                    ? "Here we asked about the business by name. The answer is shown separately."
                    : "כאן שאלנו על העסק לפי שמו. התשובה מוצגת בנפרד."}
                </p>
                <p className="site-check-ai-brand-headline">
                  {visibility.aiBrand.recognized ? visibility.aiBrand.headline : copy.visibilityBrandNotVerified}
                </p>
                <ul className="site-check-ai-query-list site-check-detail-cards">
                  <AiQueryCard
                    row={brandRow}
                    locale={locale}
                    domain={vProfile.domain}
                    businessName={reportTitle}
                    copy={copy}
                    isDiscovery={false}
                    suppressTeaser={!visibility.aiBrand.recognized}
                  />
                </ul>
              </div>
            ) : null}
            {visibility.nameConfusionNote ? (
              <p className="site-check-name-confusion" role="status">
                {visibility.nameConfusionNote}
              </p>
            ) : null}
          </>
        ) : (
          <p className="site-check-visibility-meta-line">{copy.visibilityAiUnavailable}</p>
        )}
      </ReportSection>

      <ReportSection
        id={SECTION_IDS.profiles}
        index={next()}
        title={copy.visibilitySectionProfiles}
        preview={profilesPreview}
        open={openSections.profiles}
        onToggle={() => toggleSection("profiles")}
        intro={
          (vProfile.businessModel === "local" || vProfile.businessModel === "mixed") && !hasSiteLinkedMapsProfile ? (
            <p className="site-check-profiles-note">{copy.visibilityMapsRankingNotMeasured}</p>
          ) : null
        }
      >
        {publicSearchPartial ? (
          <p className="site-check-partial-missing" role="status">
            <strong>{en ? "This check completed partially." : "הבדיקה הושלמה באופן חלקי."}</strong>{" "}
            {en
              ? "One public search query did not return usable results. Site links and the rest of the report are still shown below."
              : "שאילתת חיפוש ציבורית אחת לא החזירה תוצאות שמישות. קישורים מהאתר ושאר הדוח מוצגים למטה."}
          </p>
        ) : null}
        <p className="site-check-profiles-note">
          {en
            ? `Linked from site: ${profileCounts.linkedFromSite} · Verified in public search: ${profileCounts.verifiedPublicMentions} · ${
                publicSearchCompleted
                  ? `External web mentions: ${profileCounts.externalWebMentions}`
                  : copy.visibilityExternalWebIncomplete
              } · Needs review: ${profileCounts.possibleMatches}`
            : `קישורים מהאתר: ${profileCounts.linkedFromSite} · אומתו בחיפוש ציבורי: ${profileCounts.verifiedPublicMentions} · ${
                publicSearchCompleted
                  ? `אזכורים חיצוניים: ${profileCounts.externalWebMentions}`
                  : copy.visibilityExternalWebIncomplete
              } · לבדיקה: ${profileCounts.possibleMatches}`}
        </p>
        {siteLinkedProfiles.length > 0 ? (
          <>
            <h4 className="site-check-ai-subsection">
              {en ? "Profiles linked from your website" : "פרופילים שקושרו מהאתר"}
            </h4>
            <ul className="site-check-finding-rows">
              {siteLinkedProfiles.map((p, i) => (
                <li key={p.url ?? `${p.platform}-${i}`} className="site-check-finding-row">
                  <p className="site-check-finding-row-query" dir="auto">
                    <span className="site-check-presence-icon" aria-hidden>
                      {presencePlatformIcon(presencePlatformTitle(p))}
                    </span>{" "}
                    {presencePlatformTitle(p)}
                  </p>
                  <p className="site-check-finding-row-status">
                    <StatusBadge tone={presenceProfileBadgeTone(p)} en={en} />
                    <span>
                      {presenceSourceLabel(p, locale)} — {presenceEvidenceText(p, locale)}
                    </span>
                    {p.url ? (
                      <a href={p.url} className="site-check-inline-link" target="_blank" rel="noopener noreferrer">
                        {en ? "Open profile" : "פתיחת פרופיל"}
                      </a>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="site-check-profiles-note">
            {en ? "No outbound profile links were found on the scanned pages." : "לא נמצאו קישורי פרופיל יוצאים בעמודים שנסרקו."}
          </p>
        )}
        {searchOnlyProfiles.length > 0 ? (
          <details className="site-check-presence-possible">
            <summary>
              {en
                ? `Profiles from public search (${searchOnlyProfiles.length}) — not linked from your site`
                : `פרופילים מחיפוש ציבורי (${searchOnlyProfiles.length}) — ללא קישור מהאתר`}
            </summary>
            <ul className="site-check-finding-rows">
              {searchOnlyProfiles.map((p, i) => (
                <li key={p.url ?? `search-profile-${i}`} className="site-check-finding-row">
                  <p className="site-check-finding-row-query" dir="auto">
                    {presencePlatformTitle(p)}
                  </p>
                  <p className="site-check-finding-row-status">
                    <StatusBadge tone={presenceProfileBadgeTone(p)} en={en} />
                    <span>
                      {presenceSourceLabel(p, locale)} — {presenceEvidenceText(p, locale)}
                    </span>
                    {p.url ? (
                      <a href={p.url} className="site-check-inline-link" target="_blank" rel="noopener noreferrer">
                        {en ? "Open profile" : "פתיחת פרופיל"}
                      </a>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        {publicSearchCompleted && verifiedWebMentions.length > 0 ? (
          <div className="site-check-external-web-mentions">
            <h4 className="site-check-ai-subsection">{copy.visibilityExternalWebMentionsTitle}</h4>
            <ul className="site-check-finding-rows">
              {verifiedWebMentions.map((p, i) => (
                <li key={p.url ?? `web-${i}`} className="site-check-finding-row">
                  <p className="site-check-finding-row-query" dir="auto">
                    {externalWebMentionSourceLabel(p, locale)}
                    {p.resultTitle ? ` — ${p.resultTitle}` : ""}
                  </p>
                  <p className="site-check-finding-row-status">
                    <StatusBadge tone="positive" en={en} />
                    {p.url ? (
                      <a href={p.url} className="site-check-inline-link" target="_blank" rel="noopener noreferrer">
                        {en ? "Open mention" : "פתיחת האזכור"}
                      </a>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : !publicSearchCompleted ? (
          <p className="site-check-profiles-note" role="status">
            {copy.visibilityExternalWebIncomplete}
          </p>
        ) : null}
        {possibleProfiles.length > 0 ? (
          <details className="site-check-presence-possible">
            <summary>
              {en
                ? `Possible matches (${possibleProfiles.length}) — review manually`
                : `התאמות אפשריות (${possibleProfiles.length}) — כדאי לבדוק ידנית`}
            </summary>
            <ul className="site-check-finding-rows">
              {possibleProfiles.map((p, i) => (
                <li key={p.url ?? `possible-${i}`} className="site-check-finding-row">
                  <p className="site-check-finding-row-query" dir="auto">
                    {presencePlatformTitle(p)}
                  </p>
                  <p className="site-check-finding-row-status">
                    <StatusBadge tone="unverified" en={en} />
                    <span>
                      {presenceSourceLabel(p, locale)} — {presenceEvidenceText(p, locale)}
                    </span>
                    {p.url ? (
                      <a href={p.url} className="site-check-inline-link" target="_blank" rel="noopener noreferrer">
                        {en ? "Open link" : "פתיחת קישור"}
                      </a>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        <p className="site-check-profiles-note">{visibility.profilesCoverageNote}</p>
        {visibility.domainAuthority ? (
          <div className="site-check-domain-authority">
            <p className="site-check-profiles-note" dir="auto">
              {visibility.domainAuthority.note}
            </p>
            {visibility.domainAuthority.available ? (
              <div className="site-check-visibility-score-cards site-check-domain-metric-cards">
                {visibility.domainAuthority.rank != null ? (
                  <div className="site-check-score-card site-check-score-card--neutral">
                    <span className="site-check-score-card-title">{en ? "Domain rank" : "סמכות האתר"}</span>
                    <span className="site-check-score-card-value" dir="ltr">
                      {visibility.domainAuthority.rank}
                      <span className="site-check-score-card-sub">/ 100</span>
                    </span>
                  </div>
                ) : null}
                {visibility.domainAuthority.backlinks != null ? (
                  <div className="site-check-score-card site-check-score-card--neutral">
                    <span className="site-check-score-card-title">{en ? "Inbound links" : "קישורים נכנסים"}</span>
                    <span className="site-check-score-card-value" dir="ltr">
                      {visibility.domainAuthority.backlinks}
                    </span>
                  </div>
                ) : null}
                {visibility.domainAuthority.referringDomains != null ? (
                  <div className="site-check-score-card site-check-score-card--neutral">
                    <span className="site-check-score-card-title">{en ? "Referring domains" : "דומיינים מקשרים"}</span>
                    <span className="site-check-score-card-value" dir="ltr">
                      {visibility.domainAuthority.referringDomains}
                    </span>
                  </div>
                ) : null}
                {domainAuthorityExtendedMetricsEnabled() && visibility.domainAuthority.dofollow != null ? (
                  <div className="site-check-score-card site-check-score-card--neutral">
                    <span className="site-check-score-card-title">{en ? "Dofollow backlinks" : "קישורי dofollow"}</span>
                    <span className="site-check-score-card-value" dir="ltr">
                      {visibility.domainAuthority.dofollow}
                    </span>
                  </div>
                ) : null}
                {domainAuthorityExtendedMetricsEnabled() && visibility.domainAuthority.nofollow != null ? (
                  <div className="site-check-score-card site-check-score-card--neutral">
                    <span className="site-check-score-card-title">{en ? "Nofollow backlinks" : "קישורי nofollow"}</span>
                    <span className="site-check-score-card-value" dir="ltr">
                      {visibility.domainAuthority.nofollow}
                    </span>
                  </div>
                ) : null}
                {domainAuthorityExtendedMetricsEnabled() && visibility.domainAuthority.referringDomainsNofollow != null ? (
                  <div className="site-check-score-card site-check-score-card--neutral">
                    <span className="site-check-score-card-title">{referringDomainsNofollowLabel(locale)}</span>
                    <span className="site-check-score-card-value" dir="ltr">
                      {visibility.domainAuthority.referringDomainsNofollow}
                    </span>
                  </div>
                ) : null}
                {domainAuthorityExtendedMetricsEnabled() && visibility.domainAuthority.spamScore != null ? (
                  <div className="site-check-score-card site-check-score-card--neutral">
                    <span className="site-check-score-card-title">{en ? "Spam score" : "ציון ספאם"}</span>
                    <span className="site-check-score-card-value" dir="ltr">
                      {visibility.domainAuthority.spamScore}
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}
            {domainAuthorityExtendedMetricsEnabled() &&
            visibility.domainAuthority.available &&
            (visibility.domainAuthority.sampleLinks?.length ?? 0) > 0 ? (
              <>
                <p className="site-check-profiles-note">{backlinkSamplesHeading(locale, visibility.domainAuthority.provider)}</p>
                <ul className="site-check-finding-rows">
                  {(visibility.domainAuthority.sampleLinks ?? []).map((link, i) => (
                    <li key={`${link.source}-${i}`} className="site-check-finding-row">
                      <p className="site-check-finding-row-query" dir="ltr">
                        {link.source}
                      </p>
                      <p className="site-check-finding-row-status">
                        <span dir="ltr">→ {link.target}</span>
                        <span>
                          {backlinkSampleRowLabel(
                            locale,
                            link.dofollow,
                            visibility.isDemoData ? "mock" : visibility.domainAuthority?.provider,
                          )}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        ) : null}
      </ReportSection>

      {siteHealth ? (
        <ReportSection
          id={SECTION_IDS.health}
          index={next()}
          title={en ? "Site health" : "תקינות האתר"}
          preview={healthPreview}
          open={openSections.health}
          onToggle={() => toggleSection("health")}
        >
          {siteHealth}
        </ReportSection>
      ) : null}

      {visibility.recommendations.length > 0 ? (
        <ReportSection
          id={SECTION_IDS.recs}
          index={next()}
          title={en ? "Improvement opportunities" : "הזדמנויות לשיפור"}
          preview={recsPreview}
          open={openSections.recs}
          onToggle={() => toggleSection("recs")}
          className="site-check-report-section--recs"
        >
          <ol className="site-check-rec-steps">
            {visibility.recommendations.map((rec, i) => (
              <li key={rec.title} className={i === 0 ? "site-check-rec-step--first" : undefined}>
                {i === 0 ? <p className="site-check-rec-first-label">{en ? "First step" : "הצעד הראשון"}</p> : null}
                <p className="site-check-rec-priority">{recommendationPriorityLabel(rec.priority, locale)}</p>
                <p className="site-check-finding-headline">{rec.title}</p>
                <p className="site-check-rec-saw">
                  <span className="site-check-rec-label">{copy.visibilityRecFindingLabel}</span> {rec.saw}
                </p>
                <p>
                  <span className="site-check-rec-label">{copy.visibilityRecActionLabel}</span> {rec.action}
                </p>
                {rec.pageUrl ? (
                  <p>
                    <a href={rec.pageUrl} className="site-check-inline-link">
                      {rec.where}
                    </a>
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </ReportSection>
      ) : null}
      <div ref={reportEndRef} className="site-check-report-end" aria-hidden="true" />
    </div>
  );
}

function ScoreCard({
  title,
  card,
  en,
  onOpen,
}: {
  title: string;
  card: { tone: FindingTone; value: string | null; text: string; sub?: string };
  en: boolean;
  onOpen: () => void;
}) {
  return (
    <button type="button" className={`site-check-score-card site-check-score-card--${card.tone}`} onClick={onOpen}>
      <span className="site-check-score-card-title">{title}</span>
      {card.value ? (
        <span className="site-check-score-card-value" dir="ltr">
          {card.value}
        </span>
      ) : null}
      <span className="site-check-score-card-text">
        {card.text}
        {card.sub ? (
          <>
            <br />
            {card.sub}
          </>
        ) : null}
      </span>
      <StatusBadge tone={card.tone} en={en} />
    </button>
  );
}

function AiQueryCard({
  row,
  locale,
  domain,
  businessName,
  copy,
  isDiscovery,
  suppressTeaser,
}: {
  row: BusinessVisibilityReport["aiQueries"][number];
  locale: "he" | "en";
  domain: string;
  businessName: string;
  copy: SiteCheckCopy;
  isDiscovery: boolean;
  suppressTeaser?: boolean;
}) {
  const en = locale === "en";
  const noAnswer = Boolean(row.rawError);
  const teaser = suppressTeaser ? "" : aiAnswerTeaser(row.summary || "", 2);
  const blocks = noAnswer ? [] : aiAnswerRichBlocks(row.summary || "");
  const mentionedNames = collectMentionedBusinessNames(blocks, businessName, row.summary || "");
  const subjectKey = businessName ? normBusinessKey(businessName) : "";
  const citations = displayCitations(row.citations, { domain, locale });
  const labelFor = (url: string) =>
    citations.find((c) => c.url === url)?.label ?? displayCitations([{ title: "", url }], { domain, locale })[0]?.label ?? url;
  const inlineUrls = new Set(blocks.flatMap((b) => (b.type === "p" ? [] : b.items.flatMap((it) => it.links))));
  const sources = citations.filter((c) => c.kind !== "maps" && !inlineUrls.has(c.url));
  const maps = citations.filter((c) => c.kind === "maps" && !inlineUrls.has(c.url));
  const yes = en ? "yes" : "כן";
  const no = en ? "no" : "לא";
  const unverified = en ? "could not be verified" : "לא ניתן היה לאמת";
  const evidenceExcerpt = formatMentionEvidenceForDisplay(
    row.summary || "",
    row.mentionEvidence,
    businessMentionAliases(businessName, domain),
  );
  return (
    <li className="site-check-detail-card site-check-ai-query-item">
      <p className="site-check-ai-query-kind">
        {isDiscovery ? (en ? "Customer question" : "שאלת לקוח") : en ? "Question by business name" : "שאלה לפי שם העסק"}
      </p>
      <p className="site-check-ai-query-text" dir="auto">
        {row.query}
      </p>
      {noAnswer ? (
        <p className="site-check-finding-row-status" role="status">
          <StatusBadge tone="unverified" en={en} />
          <span>{en ? "No answer received" : "לא התקבלה תשובה"}</span>
        </p>
      ) : (
        <>
          {isDiscovery ? (
            <p className="site-check-finding-row-status">
              <StatusBadge tone={mentionTone(row.businessMentioned, false)} en={en} />
              <span>
                {en ? "Appeared in answer" : "הופיע בניסוח"}:{" "}
                <strong>{row.businessMentioned === null ? unverified : row.businessMentioned ? yes : no}</strong>
                {" · "}
                {en ? "In options list" : "ברשימת אפשרויות"}:{" "}
                <strong>
                  {row.businessListed === null || row.businessListed === undefined
                    ? unverified
                    : row.businessListed
                      ? yes
                      : no}
                </strong>
                {" · "}
                {en ? "Explicitly recommended" : "הומלץ במפורש"}:{" "}
                <strong>
                  {row.businessRecommended === null || row.businessRecommended === undefined
                    ? unverified
                    : row.businessRecommended
                      ? yes
                      : no}
                </strong>
                {" · "}
                {en ? "Site as source" : "האתר שימש כמקור"}:{" "}
                <strong>{row.officialSiteCited === null ? unverified : row.officialSiteCited ? yes : no}</strong>
              </span>
            </p>
          ) : null}
          {row.verdictReason ? (
            <p className="site-check-ai-verdict-reason" dir="auto">
              {row.verdictReason}
            </p>
          ) : null}
          {evidenceExcerpt ? (
            <p className="site-check-ai-verdict-reason site-check-ai-verdict-reason--muted" dir="auto">
              <strong>{copy.visibilityAiEvidenceFromAnswer}:</strong>{" "}
              <AiTextWithBusinessNames text={evidenceExcerpt} names={mentionedNames} subjectName={businessName} />
            </p>
          ) : null}
          {row.webSearchUsed === false ? (
            <p className="site-check-ai-verdict-reason">
              {en ? "Web search was not used for this question." : "חיפוש ברשת לא בוצע לשאלה זו."}
            </p>
          ) : row.webSearchUsed ? (
            <p className="site-check-ai-verdict-reason site-check-ai-verdict-reason--muted">
              {en ? "Answer used web search." : "התשובה השתמשה בחיפוש ברשת."}
            </p>
          ) : null}
          {teaser ? (
            <p dir="auto" className="site-check-ai-teaser">
              {teaser}
            </p>
          ) : null}
          {blocks.length > 0 || citations.length > 0 ? (
            <details className="site-check-ai-details">
              <summary>{en ? "Answer details" : "פירוט התשובה"}</summary>
              <div className="site-check-ai-detail-body" dir="auto">
                {blocks.map((b, i) =>
                  b.type === "p" ? (
                    <p key={i}>
                      <AiTextWithBusinessNames text={b.text} names={mentionedNames} subjectName={businessName} />
                    </p>
                  ) : (
                    <ul key={i} className="site-check-ai-entries">
                      {b.items.map((it, j) => (
                        <li key={j} className="site-check-ai-entry">
                          {it.name ? (
                            <strong
                              className={`site-check-ai-entry-name${businessNameIsSubject(it.name, businessName) ? " site-check-ai-entry-name--subject" : ""}`}
                            >
                              {it.name}
                            </strong>
                          ) : null}
                          {it.detail ? (
                            <span className="site-check-ai-entry-detail">
                              <AiTextWithBusinessNames text={it.detail} names={mentionedNames} subjectName={businessName} />
                            </span>
                          ) : null}
                          {it.links.length > 0 ? (
                            <span className="site-check-ai-entry-links">
                              {it.links.slice(0, 2).map((url) => (
                                <a
                                  key={url}
                                  href={url}
                                  className="site-check-inline-link"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  dir="auto"
                                >
                                  {labelFor(url)}
                                </a>
                              ))}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ),
                )}
              </div>
              {sources.length > 0 || maps.length > 0 ? (
                <>
                  <p className="site-check-ai-citations-title">{en ? "More sources in the answer" : "מקורות נוספים בתשובה"}</p>
                  <ul className="site-check-ai-citations">
                    {[...sources, ...maps].map((c) => (
                      <li key={c.url}>
                        <a
                          href={c.url}
                          className="site-check-inline-link"
                          target="_blank"
                          rel="noopener noreferrer"
                          dir="auto"
                        >
                          {c.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </details>
          ) : null}
        </>
      )}
    </li>
  );
}

function ButtonRetry({
  locale,
  copy,
  message,
  onRetry,
  showRetry = true,
  showManualCheck = false,
  onManualCheck,
}: {
  locale: "he" | "en";
  copy: SiteCheckCopy;
  message: string;
  onRetry?: () => void;
  showRetry?: boolean;
  showManualCheck?: boolean;
  onManualCheck?: () => void;
}) {
  return (
    <div className="site-check-error-block">
      <p className="site-check-alert site-check-alert--error" role="alert">
        {message}
      </p>
      <div className="site-check-error-actions">
        {showManualCheck && onManualCheck ? (
          <button type="button" className="btn btn-primary site-check-action-btn" onClick={onManualCheck}>
            {copy.visibilityManualCheckButton}
          </button>
        ) : null}
        {showRetry && onRetry ? (
          <button type="button" className="btn btn-secondary site-check-action-btn" onClick={onRetry}>
            {locale === "en" ? "Try again" : "נסו שוב"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
