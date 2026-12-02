"use client";

import type { SiteCheckCopy } from "@/lib/pages/site-check/copy";
import { aiAnswersUnavailable } from "@/lib/business-visibility/availability";
import type { BusinessProfile, BusinessVisibilityReport } from "@/lib/business-visibility/types";
import type { SiteCheckReport } from "@/lib/site-check/types";
import {
  formatAiOverviewStatus,
  formatOrganicRowDisplay,
} from "@/lib/search-visibility/organic-row-label";
import type { VisibilityRow } from "@/lib/search-visibility/types";
import { googleVisibilityInsight } from "@/lib/search-visibility/google-gap-insight";
import {
  scoreGoogleAi,
  scoreGoogleOrganic,
  scoreOpenAiDiscovery,
} from "@/lib/business-visibility/visibility-summary-scores";
import { VisibilityPhraseConfirm, type VisibilityRunInput } from "@/components/tools/VisibilityPhraseConfirm";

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
};

function aiOverviewDetail(row: VisibilityRow, locale: "he" | "en"): string {
  const base = formatAiOverviewStatus(row.aiStatus, locale);
  if (row.aiStatus === "shown_site_cited" && row.aiCitationUrl) {
    return base;
  }
  return base;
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
}: Props) {
  const reportTitle = profile.businessName ?? siteReport.inputLabel;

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

  if (visibilityStatus === "confirm" || (visibilityStatus === "idle" && !visibility)) {
    return (
      <VisibilityPhraseConfirm
        locale={locale}
        copy={copy}
        siteReport={siteReport}
        profile={profile}
        onRun={onRunVisibility}
      />
    );
  }

  if (visibilityStatus === "running") {
    return (
      <div className="site-check-running site-check-running--visibility" role="status">
        <span className="site-check-spinner" aria-hidden="true" />
        <p>{locale === "en" ? "Checking visibility in search and AI…" : "בודקים נראות בחיפוש וב־AI…"}</p>
      </div>
    );
  }

  if (visibilityStatus === "error" && !visibility) {
    return (
      <ButtonRetry
        locale={locale}
        message={visibilityError || copy.errorGeneric}
        onRetry={onRetry}
        showRetry
      />
    );
  }

  if (!visibility) return null;

  const visibilityErrorBanner =
    visibilityStatus === "error" ? visibilityError || copy.errorGeneric : null;

  const aiUnavailable = aiAnswersUnavailable(visibility.aiQueries);
  const googleRows = visibility.googleSearch?.rows ?? [];
  const organicScore = googleRows.length ? scoreGoogleOrganic(googleRows, locale) : null;
  const aiOverviewScore = googleRows.length ? scoreGoogleAi(googleRows, locale) : null;
  const openAiScore = !aiUnavailable ? scoreOpenAiDiscovery(visibility.aiQueries, locale) : null;
  const shownProfiles = visibility.profiles.filter((p) => p.status !== "not_found");
  const googleInsight =
    visibility.googleSearch &&
    googleVisibilityInsight({
      locale,
      siteKind: siteReport.siteKind,
      rows: visibility.googleSearch.rows,
      homeUrl: siteReport.homeUrl,
      partialScan: visibility.partial,
    });
  const recs = visibility.recommendations.slice(0, 2);
  const discoveryRows = visibility.aiQueries.filter((r) => r.kind !== "brand_recognition");
  const brandRow = visibility.aiQueries.find((r) => r.kind === "brand_recognition");
  const missingGoogle = googleRows.filter((r) => r.partialError);
  const missingAi = visibility.aiQueries.filter((r) => r.rawError);

  return (
    <div className="site-check-visibility-stack">
      {visibilityErrorBanner ? (
        <p className="site-check-alert site-check-alert--error" role="alert">
          {visibilityErrorBanner}
        </p>
      ) : null}
      <header className="site-check-visibility-header">
        <h2 className="site-check-report-title">
          {locale === "en" ? `Visibility results for ${reportTitle}` : `תוצאות הבדיקה של ${reportTitle}`}
        </h2>
        <p className="site-check-insight-headline site-check-insight-headline--compact">{visibility.primaryInsight.headline}</p>
        <p className="site-check-insight-detail">{visibility.primaryInsight.detail}</p>
      </header>

      {visibility.isDemoData && <p className="site-check-demo-flag">{copy.visibilityDemoNote}</p>}
      {visibility.partial && (
        <>
          <p className="site-check-partial-headline" role="status">
            {copy.visibilityPartialNote}
          </p>
          {organicScore && missingGoogle.length > 0 ? (
            <p className="site-check-partial-glance" role="status">
              {locale === "en"
                ? `Site found in ${organicScore.found} phrase${organicScore.found === 1 ? "" : "s"}; no result for ${missingGoogle.length} phrase${missingGoogle.length === 1 ? "" : "s"}.`
                : `האתר נמצא ב־${organicScore.found} ביטויים; עבור ${missingGoogle.length === 1 ? "ביטוי אחד" : `${missingGoogle.length} ביטויים`} לא התקבלה תוצאה.`}
            </p>
          ) : null}
          {missingGoogle.length > 0 || missingAi.length > 0 ? (
            <div className="site-check-partial-missing" role="status">
              <p>
                <strong>
                  {locale === "en"
                    ? "Missing results (excluded from scores):"
                    : "תוצאות שלא התקבלו (מוחרגות מהמונים):"}
                </strong>
              </p>
              <ul>
                {missingGoogle.map((row) => (
                  <li key={row.query} dir="auto">
                    {locale === "en" ? `Google: «${row.query}»` : `גוגל: «${row.query}»`}
                    {" — "}
                    {locale === "en" ? "No result from provider" : "לא התקבלה תוצאה מהספק"}
                  </li>
                ))}
                {missingAi.map((row) => (
                  <li key={row.id} dir="auto">
                    {locale === "en" ? `OpenAI: ${row.kind}` : `OpenAI: ${row.kind}`}
                    {" — "}
                    {locale === "en" ? "No answer received" : "לא התקבלה תשובה"}
                  </li>
                ))}
              </ul>
              <p className="site-check-partial-retry-note">
                {locale === "en"
                  ? "Retry is unavailable until we can re-run only the failed checks without charging quota again."
                  : "נסיון חוזר יופיע רק כשנתמך בהרצה מחדש של החלק שנכשל בלי לצרוך מכסה שוב."}
              </p>
            </div>
          ) : null}
        </>
      )}

      <div className="site-check-visibility-score-cards" role="list">
        {organicScore ? (
          <article className="site-check-score-card" role="listitem">
            <h3>{locale === "en" ? "Google organic" : "גוגל אורגני"}</h3>
            <p className="site-check-score-card-value" dir="ltr">
              {organicScore.found}/{organicScore.total}
            </p>
            <p>{organicScore.label}</p>
          </article>
        ) : (
          <article className="site-check-score-card site-check-score-card--muted" role="listitem">
            <h3>{locale === "en" ? "Google organic" : "גוגל אורגני"}</h3>
            <p>{copy.visibilityGoogleUnavailable}</p>
          </article>
        )}
        {aiOverviewScore ? (
          <article className="site-check-score-card" role="listitem">
            <h3>{locale === "en" ? "Google AI overview" : "סקירות AI של גוגל"}</h3>
            <p className="site-check-score-card-value" dir="ltr">
              {aiOverviewScore.found}/{aiOverviewScore.total}
            </p>
            <p>{aiOverviewScore.label}</p>
          </article>
        ) : (
          <article className="site-check-score-card site-check-score-card--muted" role="listitem">
            <h3>{locale === "en" ? "Google AI overview" : "סקירות AI של גוגל"}</h3>
            <p>{copy.visibilityGoogleUnavailable}</p>
          </article>
        )}
        {openAiScore ? (
          <article className="site-check-score-card" role="listitem">
            <h3>{locale === "en" ? "OpenAI answers" : "תשובות OpenAI"}</h3>
            <p className="site-check-score-card-value" dir="ltr">
              {openAiScore.found}/{openAiScore.total}
            </p>
            <p>{openAiScore.label}</p>
          </article>
        ) : (
          <article className="site-check-score-card site-check-score-card--muted" role="listitem">
            <h3>{locale === "en" ? "OpenAI answers" : "תשובות OpenAI"}</h3>
            <p>{copy.visibilityAiUnavailable}</p>
          </article>
        )}
      </div>

      {visibility.googleSearch ? (
        <section className="site-check-google-visibility" aria-labelledby="site-check-google-title">
          <h3 id="site-check-google-title">
            {locale === "en" ? "Google — by phrase" : "גוגל — לפי ביטוי"}
          </h3>
          <p className="site-check-visibility-meta-line">
            {copy.visibilityCheckedAt}:{" "}
            {new Date(visibility.googleSearch.checkedAt).toLocaleString(locale === "en" ? "en-IL" : "he-IL")}
            {" · "}
            {visibility.googleSearch.locationLabel}
            {" · "}
            {visibility.googleSearch.language}
            {" · "}
            {visibility.googleSearch.device === "mobile"
              ? copy.visibilityDeviceMobile
              : copy.visibilityDeviceDesktop}
          </p>
          <ul className="site-check-google-organic-list site-check-detail-cards">
            {visibility.googleSearch.rows.map((row) => {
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
                        {" "}
                        <a href={organic.url} className="site-check-finding-example">
                          {locale === "en" ? "View page" : "לעמוד"}
                        </a>
                      </>
                    ) : null}
                  </p>
                  <p
                    className={
                      row.partialError
                        ? "site-check-google-ai-overview site-check-row-missing"
                        : "site-check-google-ai-overview"
                    }
                  >
                    {row.partialError
                      ? locale === "en"
                        ? "AI overview: No result from provider"
                        : "סקירת AI: לא התקבלה תוצאה מהספק"
                      : null}
                    {!row.partialError ? (
                      <>
                        {locale === "en" ? "AI overview: " : "סקירת AI: "}
                        {aiOverviewDetail(row, locale)}
                      </>
                    ) : null}
                    {!row.partialError && row.aiCitationUrl ? (
                      <>
                        {" "}
                        <a href={row.aiCitationUrl} className="site-check-finding-example" dir="ltr">
                          {locale === "en" ? "Source" : "מקור"}
                        </a>
                      </>
                    ) : null}
                  </p>
                </li>
              );
            })}
          </ul>
          {googleInsight ? (
            <div className="site-check-google-insight">
              <p className="site-check-finding-headline">{googleInsight.headline}</p>
              <p>{googleInsight.detail}</p>
            </div>
          ) : null}
        </section>
      ) : null}

      {!aiUnavailable && (
        <section className="site-check-visibility-ai" aria-labelledby="site-check-ai-title">
          <h3 id="site-check-ai-title">{locale === "en" ? "OpenAI — by question" : "OpenAI — לפי שאלה"}</h3>
          <p className="site-check-ai-discovery">{visibility.aiDiscovery.headline}</p>
          <p className="site-check-ai-discovery-note">{visibility.aiDiscovery.detail}</p>
          {brandRow ? (
            <>
              <p className="site-check-ai-brand-headline">{visibility.aiBrand.headline}</p>
              <p className="site-check-ai-brand-detail">{visibility.aiBrand.detail}</p>
            </>
          ) : null}
          <ul className="site-check-ai-query-list site-check-detail-cards">
            {discoveryRows.map((row) => (
              <AiQueryCard key={row.id} row={row} locale={locale} isDiscovery />
            ))}
            {brandRow ? <AiQueryCard key={brandRow.id} row={brandRow} locale={locale} isDiscovery={false} /> : null}
          </ul>
        </section>
      )}

      {recs.length > 0 ? (
        <section className="site-check-recs" aria-labelledby="site-check-recs-title">
          <h3 id="site-check-recs-title">{locale === "en" ? "Promote now" : "מה כדאי לקדם עכשיו"}</h3>
          <ol className="site-check-rec-steps">
            {recs.map((rec) => (
              <li key={rec.title}>
                <p className="site-check-finding-headline">{rec.title}</p>
                <p>
                  <strong>{locale === "en" ? "Finding: " : "ממצא: "}</strong>
                  {rec.saw}
                </p>
                <p>
                  <strong>{locale === "en" ? "Why it matters: " : "משמעות: "}</strong>
                  {rec.action}
                </p>
                {rec.pageUrl ? (
                  <p>
                    <a href={rec.pageUrl} className="site-check-finding-example">
                      {rec.where}
                    </a>
                  </p>
                ) : (
                  <p>{rec.where}</p>
                )}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <p className="site-check-visibility-cta-bridge">
          {locale === "en"
            ? "Not enough signal yet — widen phrases or connect Search Console for click data."
            : "אין עדיין מספיק נתונים — כדאי להרחיב ביטויים או לחבר Search Console לנתוני חשיפות."}
        </p>
      )}

      <section className="site-check-profiles" aria-labelledby="site-check-profiles-title">
        <h3 id="site-check-profiles-title">{locale === "en" ? "Maps & public profiles" : "מפות ופרופילים ציבוריים"}</h3>
        {profile.businessModel === "local" || profile.businessModel === "mixed" ? (
          <p className="site-check-profiles-note">
            {locale === "en"
              ? "Maps listing rank and organic website rank are separate listings — we report each on its own."
              : "דירוג כרטיס העסק במפות ודירוג האתר באורגני הם נפרדים — כל אחד מוצג בנפרד."}
          </p>
        ) : null}
        <ul className="site-check-detail-cards">
          {shownProfiles.map((p) => (
            <li key={p.platform} className="site-check-detail-card">
              <strong>{p.platform}</strong>
              <p>
                {p.status === "needs_verification"
                  ? locale === "en"
                    ? "Uncertain public match"
                    : "התאמה ציבורית לא ודאית"
                  : p.evidence}
              </p>
              {p.url ? (
                <a href={p.url} className="site-check-finding-example" dir="ltr">
                  {locale === "en" ? "Open profile" : "פתיחת פרופיל"}
                </a>
              ) : null}
            </li>
          ))}
        </ul>
        {shownProfiles.length === 0 && (
          <p>{locale === "en" ? "No profile links were verified in this check." : "לא אומתו פרופילים בבדיקה הזו."}</p>
        )}
        <p className="site-check-profiles-note">{visibility.profilesCoverageNote}</p>
      </section>

      {visibility.visibilityUsage ? (
        <p className="site-check-visibility-quota" role="status">
          {locale === "en"
            ? `Paid checks today: ${visibility.visibilityUsage.used} / ${visibility.visibilityUsage.limit}.`
            : `בדיקות בתשלום היום: ${visibility.visibilityUsage.used} מתוך ${visibility.visibilityUsage.limit}.`}
        </p>
      ) : null}

      {visibility.nameConfusionNote ? (
        <p className="site-check-name-confusion" role="status">
          {visibility.nameConfusionNote}
        </p>
      ) : null}
    </div>
  );
}

function AiQueryCard({
  row,
  locale,
  isDiscovery,
}: {
  row: BusinessVisibilityReport["aiQueries"][number];
  locale: "he" | "en";
  isDiscovery: boolean;
}) {
  const noAnswer = row.businessMentioned === null && row.rawError;
  return (
    <li className="site-check-detail-card site-check-ai-query-item">
      <p className="site-check-ai-query-kind">
        {isDiscovery
          ? locale === "en"
            ? "Discovery (no brand in question)"
            : "גילוי (בלי שם המותג)"
          : locale === "en"
            ? "Brand recognition"
            : "זיהוי לפי שם"}
      </p>
      <p dir="auto">
        <strong>{row.query}</strong>
      </p>
      {noAnswer ? (
        <p role="status">{locale === "en" ? "No answer received" : "לא התקבלה תשובה"}</p>
      ) : (
        <>
          {isDiscovery && row.businessMentioned !== null ? (
            <p className="site-check-ai-query-flags">
              {locale === "en" ? "Mentioned: " : "הוזכר: "}
              {row.businessMentioned ? (locale === "en" ? "yes" : "כן") : locale === "en" ? "no" : "לא"}
              {" · "}
              {locale === "en" ? "Site cited: " : "האתר צוטט: "}
              {row.officialSiteCited ? (locale === "en" ? "yes" : "כן") : locale === "en" ? "no" : "לא"}
            </p>
          ) : null}
          <details>
            <summary>{locale === "en" ? "Answer details" : "פירוט התשובה"}</summary>
            <p>{row.summary}</p>
            {row.citations.length > 0 ? (
              <ul className="site-check-ai-citations">
                {row.citations.map((c) => (
                  <li key={c.url}>
                    <a href={c.url} dir="ltr">
                      {c.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </details>
        </>
      )}
    </li>
  );
}

function ButtonRetry({
  locale,
  message,
  onRetry,
  showRetry = true,
}: {
  locale: "he" | "en";
  message: string;
  onRetry?: () => void;
  showRetry?: boolean;
}) {
  return (
    <div className="site-check-error-block">
      <p className="site-check-alert site-check-alert--error" role="alert">
        {message}
      </p>
      {showRetry && onRetry ? (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          {locale === "en" ? "Try again" : "נסו שוב"}
        </button>
      ) : null}
    </div>
  );
}