"use client";

import type { SiteCheckCopy } from "@/lib/pages/site-check/copy";
import { aiAnswersUnavailable } from "@/lib/business-visibility/availability";
import type { BusinessProfile, BusinessVisibilityReport } from "@/lib/business-visibility/types";
import type { SiteCheckReport } from "@/lib/site-check/types";
import {
  formatAiOverviewStatus,
  formatOrganicRowDisplay,
} from "@/lib/search-visibility/organic-row-label";
import {
  scoreGoogleAi,
  scoreGoogleOrganic,
  scoreOpenAiDiscovery,
} from "@/lib/business-visibility/visibility-summary-scores";
import { describeGoogleAiOverviews } from "@/lib/business-visibility/report-summary";
import { cleanBusinessName } from "@/lib/business-visibility/clean-business-name";
import { VisibilityPhraseConfirm, type VisibilityRunInput } from "@/components/tools/VisibilityPhraseConfirm";
import { displayCitations } from "@/lib/business-visibility/citation-label";
import { aiAnswerBlocks, aiAnswerTeaser } from "@/lib/display/strip-markdown";

type Props = {
  locale: "he" | "en";
  copy: SiteCheckCopy;
  siteReport: SiteCheckReport;
  profile: BusinessProfile;
  visibility: BusinessVisibilityReport | null;
  visibilityStatus: "idle" | "confirm" | "running" | "ready" | "error";
  visibilityError: string;
  onRunVisibility: (input: VisibilityRunInput) => void;
  onConfirmMarket?: (market: { countryCode: string; countryLabel: string }) => void;
  onRetry?: () => void;
  onRequestManualCheck?: () => void;
  confirmDraft?: VisibilityRunInput | null;
};

const SECTION_IDS = {
  google: "site-check-google-title",
  googleAi: "site-check-google-ai",
  openai: "site-check-ai-title",
} as const;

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

export function BusinessVisibilityResults({
  locale,
  copy,
  siteReport,
  profile,
  visibility,
  visibilityStatus,
  visibilityError,
  onRunVisibility,
  onConfirmMarket,
  onRetry,
  onRequestManualCheck,
  confirmDraft,
}: Props) {
  const quotaExhausted = visibilityStatus === "error" && visibilityError === copy.visibilityLimit;

  if (profile.needsMarketConfirmation && visibilityStatus === "idle") {
    return (
      <VisibilityPhraseConfirm
        locale={locale}
        copy={copy}
        siteReport={siteReport}
        profile={profile}
        needsMarketPick
        onConfirmMarket={onConfirmMarket}
        onRun={onRunVisibility}
      />
    );
  }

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
      />
    );
  }

  if (visibilityStatus === "running") {
    return (
      <div className="site-check-running site-check-running--visibility" role="status">
        <span className="site-check-spinner" aria-hidden="true" />
        <p>{copy.visibilityRunningMain}</p>
        <p className="site-check-running-eta">{copy.visibilityRunningEta}</p>
      </div>
    );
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
  const visibilityErrorBanner =
    visibilityStatus === "error" ? visibilityError || copy.errorGeneric : null;

  const aiUnavailable = aiAnswersUnavailable(visibility.aiQueries);
  const google = visibility.googleSearch;
  const googleRows = google?.rows ?? [];
  const organicScore = googleRows.length ? scoreGoogleOrganic(googleRows, locale) : null;
  const aiOverviewScore = googleRows.length ? scoreGoogleAi(googleRows, locale) : null;
  const aiOverviewSentence = googleRows.length ? describeGoogleAiOverviews(googleRows, locale) : "";
  const openAiScore = !aiUnavailable
    ? scoreOpenAiDiscovery(visibility.aiQueries, locale, {
        businessName: vProfile.businessName,
        domain: vProfile.domain,
      })
    : null;
  const shownProfiles = visibility.profiles.filter((p) => p.status !== "not_found");
  const [firstStep, ...moreSteps] = visibility.recommendations;
  const discoveryRows = visibility.aiQueries.filter((r) => r.kind !== "brand_recognition");
  const brandRow = visibility.aiQueries.find((r) => r.kind === "brand_recognition");
  const missingGoogle = googleRows.filter((r) => r.partialError);
  const missingAi = visibility.aiQueries.filter((r) => r.rawError);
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

  const organicCardValue =
    organicScore && organicScore.total > 0 ? `${organicScore.found}/${organicScore.total}` : null;
  const organicCardText = !organicScore
    ? copy.visibilityGoogleUnavailable
    : organicScore.total === 0
      ? en
        ? "No result from the provider"
        : "לא התקבלה תוצאה מהספק"
      : organicScore.found === 0
        ? en
          ? "Not found in the results received"
          : "לא נמצא בתוצאות שהתקבלו"
        : en
          ? "Phrases where the site was found"
          : "ביטויים שבהם האתר נמצא";

  return (
    <div className="site-check-visibility-stack">
      {visibilityErrorBanner ? (
        <p className="site-check-alert site-check-alert--error" role="alert">
          {visibilityErrorBanner}
        </p>
      ) : null}

      <header className="site-check-visibility-hero">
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
          </p>
          <p className="site-check-visibility-hero-summary">{visibility.primaryInsight.headline}</p>
        </div>
        {typeof healthScore === "number" ? (
          <HealthRing score={healthScore} label={en ? "Site health" : "תקינות האתר"} />
        ) : null}
      </header>

      {visibility.isDemoData && <p className="site-check-demo-flag">{copy.visibilityDemoNote}</p>}

      <nav className="site-check-visibility-score-cards" aria-label={en ? "Result summary" : "סיכום התוצאות"}>
        <a href={`#${SECTION_IDS.google}`} className="site-check-score-card">
          <span className="site-check-score-card-title">{en ? "Google organic" : "גוגל אורגני"}</span>
          {organicCardValue ? (
            <span className="site-check-score-card-value" dir="ltr">
              {organicCardValue}
            </span>
          ) : null}
          <span className="site-check-score-card-text">{organicCardText}</span>
        </a>
        <a href={`#${SECTION_IDS.googleAi}`} className="site-check-score-card">
          <span className="site-check-score-card-title">{en ? "Google AI overviews" : "סקירות AI בגוגל"}</span>
          {aiOverviewScore && aiOverviewScore.total > 0 ? (
            <span className="site-check-score-card-value" dir="ltr">
              {aiOverviewScore.found}/{aiOverviewScore.total}
            </span>
          ) : null}
          <span className="site-check-score-card-text">{aiOverviewSentence || copy.visibilityGoogleUnavailable}</span>
        </a>
        <a href={`#${SECTION_IDS.openai}`} className="site-check-score-card">
          <span className="site-check-score-card-title">{en ? "OpenAI answers" : "תשובות OpenAI"}</span>
          {openAiScore && openAiScore.total > 0 ? (
            <>
              <span className="site-check-score-card-value" dir="ltr">
                {openAiScore.found}/{openAiScore.total}
              </span>
              <span className="site-check-score-card-text">
                {en ? "Answers that mentioned the business" : "תשובות שבהן העסק הוזכר"}
                <br />
                {en
                  ? `Site cited in ${openAiScore.cited ?? 0} of ${openAiScore.total}`
                  : `האתר צוטט ב־${openAiScore.cited ?? 0} מתוך ${openAiScore.total}`}
              </span>
            </>
          ) : (
            <span className="site-check-score-card-text">
              {openAiScore ? (en ? "Could not be verified" : "לא ניתן היה לאמת") : copy.visibilityAiUnavailable}
            </span>
          )}
        </a>
      </nav>

      {firstStep ? (
        <section className="site-check-first-step" aria-labelledby="site-check-first-step-title">
          <h3 id="site-check-first-step-title">{en ? "First step" : "צעד ראשון"}</h3>
          <p className="site-check-first-step-action">{firstStep.action}</p>
          <p className="site-check-first-step-why">{firstStep.saw}</p>
          {firstStep.pageUrl ? (
            <a href={firstStep.pageUrl} className="site-check-finding-example">
              {firstStep.where}
            </a>
          ) : null}
        </section>
      ) : null}

      {visibility.partial && (missingGoogle.length > 0 || missingAi.length > 0) ? (
        <div className="site-check-partial-missing" role="status">
          <p>
            <strong>{en ? "Results not received (excluded from the counts):" : "תוצאות שלא התקבלו (לא נספרו):"}</strong>
          </p>
          <ul>
            {missingGoogle.map((row) => (
              <li key={row.query} dir="auto">
                {en ? `Google: “${row.query}” — no result from the provider` : `גוגל: "${row.query}" — לא התקבלה תוצאה מהספק`}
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

      {google ? (
        <section className="site-check-google-visibility" aria-labelledby={SECTION_IDS.google}>
          <h3 id={SECTION_IDS.google}>{copy.visibilitySectionGoogle}</h3>
          <p className="site-check-visibility-meta-line">
            {copy.visibilitySearchLocationLabel}: {google.locationLabel}
            {" · "}
            {google.languageLabel}
            {" · "}
            {google.device === "mobile" ? copy.visibilityDeviceMobile : copy.visibilityDeviceDesktop}
            {checkedAt ? (
              <>
                {" · "}
                {copy.visibilityCheckedAt}: <span dir="ltr">{checkedAt}</span>
              </>
            ) : null}
          </p>
          <ul className="site-check-google-organic-list site-check-detail-cards">
            {google.rows.map((row) => {
              const organic = formatOrganicRowDisplay(row, locale);
              return (
                <li key={row.query} className="site-check-detail-card">
                  <p className="site-check-google-query" dir="auto">
                    <strong>{row.query}</strong>
                  </p>
                  <p className={organic.unusable ? "site-check-row-missing" : undefined}>
                    {organic.text}
                    {organic.url ? (
                      <>
                        {" · "}
                        <a href={organic.url} className="site-check-finding-example">
                          {en ? "View page" : "לעמוד"}
                        </a>
                      </>
                    ) : null}
                  </p>
                </li>
              );
            })}
          </ul>
          <h4 id={SECTION_IDS.googleAi} className="site-check-ai-subsection">
            {en ? "Google AI overviews" : "סקירות AI בגוגל"}
          </h4>
          <p>{aiOverviewSentence}</p>
          <ul className="site-check-ai-overview-rows">
            {google.rows.map((row) => (
              <li key={row.query}>
                <span dir="auto">{row.query}</span>
                {": "}
                {row.partialError ? (en ? "No result from the provider" : "לא התקבלה תוצאה מהספק") : formatAiOverviewStatus(row.aiStatus, locale)}
                {row.aiCitationUrl ? (
                  <>
                    {" · "}
                    <a href={row.aiCitationUrl} className="site-check-finding-example">
                      {en ? "Cited page" : "העמוד שצוטט"}
                    </a>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p id={SECTION_IDS.google} className="site-check-visibility-meta-line">
          {copy.visibilityGoogleUnavailable}
          <span id={SECTION_IDS.googleAi} />
        </p>
      )}

      {!aiUnavailable ? (
        <section className="site-check-visibility-ai" aria-labelledby={SECTION_IDS.openai}>
          <h3 id={SECTION_IDS.openai}>{copy.visibilitySectionOpenAi}</h3>
          <h4 className="site-check-ai-subsection">{copy.visibilityDiscoveryTitle}</h4>
          <p className="site-check-ai-discovery-note">{discoveryExplainer}</p>
          <p className="site-check-ai-discovery">{visibility.aiDiscovery.headline}</p>
          {visibility.aiDiscovery.detail ? (
            <p className="site-check-ai-discovery-note">{visibility.aiDiscovery.detail}</p>
          ) : null}
          <ul className="site-check-ai-query-list site-check-detail-cards">
            {discoveryRows.map((row) => (
              <AiQueryCard key={row.id} row={row} locale={locale} domain={vProfile.domain} isDiscovery />
            ))}
          </ul>
        </section>
      ) : (
        <p id={SECTION_IDS.openai} className="site-check-visibility-meta-line">
          {copy.visibilityAiUnavailable}
        </p>
      )}

      {brandRow && !aiUnavailable ? (
        <section className="site-check-visibility-ai-brand" aria-labelledby="site-check-ai-brand-title">
          <h3 id="site-check-ai-brand-title">{copy.visibilitySectionBrandTitle}</h3>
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
              isDiscovery={false}
              suppressTeaser={!visibility.aiBrand.recognized}
            />
          </ul>
        </section>
      ) : null}

      {visibility.nameConfusionNote ? (
        <p className="site-check-name-confusion" role="status">
          {visibility.nameConfusionNote}
        </p>
      ) : null}

      <section className="site-check-profiles" aria-labelledby="site-check-profiles-title">
        <h3 id="site-check-profiles-title">{copy.visibilitySectionProfiles}</h3>
        {vProfile.businessModel === "local" || vProfile.businessModel === "mixed" ? (
          <p className="site-check-profiles-note">
            {en ? "Maps ranking was not measured in this check." : "דירוג במפות לא נמדד בבדיקה זו."}
          </p>
        ) : null}
        <ul className="site-check-detail-cards">
          {shownProfiles.map((p) => (
            <li key={p.platform} className="site-check-detail-card">
              <strong>{p.platform}</strong>
              <p>
                {p.status === "needs_verification"
                  ? en
                    ? "Possible public match — not verified"
                    : "התאמה ציבורית אפשרית — לא אומתה"
                  : p.evidence}
              </p>
              {p.url && p.status === "verified" ? (
                <a href={p.url} className="site-check-finding-example" dir="ltr">
                  {en ? "Open profile" : "פתיחת פרופיל"}
                </a>
              ) : null}
            </li>
          ))}
        </ul>
        {shownProfiles.length === 0 && (
          <p>{en ? "No profile links were verified in this check." : "לא אומתו פרופילים בבדיקה הזו."}</p>
        )}
        <p className="site-check-profiles-note">{visibility.profilesCoverageNote}</p>
      </section>

      {moreSteps.length > 0 ? (
        <section className="site-check-recs" aria-labelledby="site-check-recs-title">
          <h3 id="site-check-recs-title">{copy.visibilitySectionPromote}</h3>
          <ol className="site-check-rec-steps">
            {moreSteps.map((rec) => (
              <li key={rec.title}>
                <p className="site-check-finding-headline">{rec.title}</p>
                <p>{rec.saw}</p>
                <p>{rec.action}</p>
                {rec.pageUrl ? (
                  <p>
                    <a href={rec.pageUrl} className="site-check-finding-example">
                      {rec.where}
                    </a>
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <span className="site-check-ai-chip">
      {label}: <strong>{value}</strong>
    </span>
  );
}

function AiQueryCard({
  row,
  locale,
  domain,
  isDiscovery,
  suppressTeaser,
}: {
  row: BusinessVisibilityReport["aiQueries"][number];
  locale: "he" | "en";
  domain: string;
  isDiscovery: boolean;
  suppressTeaser?: boolean;
}) {
  const en = locale === "en";
  const noAnswer = Boolean(row.rawError);
  const teaser = suppressTeaser ? "" : aiAnswerTeaser(row.summary || "", 2);
  const blocks = noAnswer ? [] : aiAnswerBlocks(row.summary || "");
  const citations = displayCitations(row.citations, { domain, locale });
  const sources = citations.filter((c) => c.kind !== "maps");
  const maps = citations.filter((c) => c.kind === "maps");
  const yes = en ? "yes" : "כן";
  const no = en ? "no" : "לא";
  const unverified = en ? "could not be verified" : "לא ניתן היה לאמת";
  return (
    <li className="site-check-detail-card site-check-ai-query-item">
      {isDiscovery ? (
        <p className="site-check-ai-query-kind">{en ? "Customer question" : "שאלת לקוח"}</p>
      ) : null}
      <p dir="auto">
        <strong>{row.query}</strong>
      </p>
      {noAnswer ? (
        <p role="status">{en ? "No answer received" : "לא התקבלה תשובה"}</p>
      ) : (
        <>
          {isDiscovery ? (
            <p className="site-check-ai-query-flags">
              <Chip
                label={en ? "Business mentioned" : "העסק הוזכר"}
                value={row.businessMentioned === null ? unverified : row.businessMentioned ? yes : no}
              />
              <Chip
                label={en ? "Site cited" : "האתר צוטט"}
                value={row.officialSiteCited === null ? unverified : row.officialSiteCited ? yes : no}
              />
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
                    <p key={i}>{b.text}</p>
                  ) : b.type === "ol" ? (
                    <ol key={i}>
                      {b.items.map((it, j) => (
                        <li key={j}>{it}</li>
                      ))}
                    </ol>
                  ) : (
                    <ul key={i}>
                      {b.items.map((it, j) => (
                        <li key={j}>{it}</li>
                      ))}
                    </ul>
                  ),
                )}
              </div>
              {sources.length > 0 ? (
                <>
                  <p className="site-check-ai-citations-title">{en ? "Sources in the answer" : "מקורות בתשובה"}</p>
                  <ul className="site-check-ai-citations">
                    {sources.map((c) => (
                      <li key={c.url}>
                        <a
                          href={c.url}
                          className="btn btn-secondary site-check-ai-source-btn"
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
              {maps.length > 0 ? (
                <>
                  <p className="site-check-ai-citations-title">
                    {en ? "Map links that appeared in the model's answer" : "קישורי מפות שהופיעו בתשובת המודל"}
                  </p>
                  <ul className="site-check-ai-citations">
                    {maps.map((c) => (
                      <li key={c.url}>
                        <a
                          href={c.url}
                          className="btn btn-secondary site-check-ai-source-btn"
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
          <button
            type="button"
            className="btn btn-primary btn-lg site-check-visibility-btn"
            onClick={onManualCheck}
          >
            {copy.visibilityManualCheckButton}
          </button>
        ) : null}
        {showRetry && onRetry ? (
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            {locale === "en" ? "Try again" : "נסו שוב"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
