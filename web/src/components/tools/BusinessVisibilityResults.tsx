"use client";

import { FormEvent, useState } from "react";
import type { SiteCheckCopy } from "@/lib/pages/site-check/copy";
import { aiAnswersUnavailable } from "@/lib/business-visibility/availability";
import type { BusinessProfile, BusinessVisibilityReport } from "@/lib/business-visibility/types";
import type { SiteCheckReport } from "@/lib/site-check/types";
import {
  formatAiOverviewStatus,
  formatOrganicRowDisplay,
} from "@/lib/search-visibility/organic-row-label";
import { googleVisibilityInsight } from "@/lib/search-visibility/google-gap-insight";

type Props = {
  locale: "he" | "en";
  copy: SiteCheckCopy;
  siteReport: SiteCheckReport;
  profile: BusinessProfile;
  visibility: BusinessVisibilityReport | null;
  visibilityStatus: "idle" | "running" | "ready" | "error";
  visibilityError: string;
  onConfirmMarket?: (market: { countryCode: string; countryLabel: string }) => void;
  onRetry?: () => void;
};

export function BusinessVisibilityResults({
  locale,
  copy,
  siteReport,
  profile,
  visibility,
  visibilityStatus,
  visibilityError,
  onConfirmMarket,
  onRetry,
}: Props) {
  const [marketCode, setMarketCode] = useState(profile.targetMarket.countryCode);
  const [marketLabel, setMarketLabel] = useState(profile.targetMarket.countryLabel);

  const reportTitle =
    profile.businessName ??
    siteReport.inputLabel;

  function onMarketSubmit(event: FormEvent) {
    event.preventDefault();
    onConfirmMarket?.({ countryCode: marketCode, countryLabel: marketLabel });
  }

  if (profile.needsMarketConfirmation && visibilityStatus === "idle") {
    return (
      <section className="site-check-visibility-primary" aria-labelledby="site-check-market-title">
        <h2 id="site-check-market-title" className="site-check-report-title">
          {profile.marketQuestion}
        </h2>
        <form className="site-check-market-form" onSubmit={onMarketSubmit}>
          {profile.alternateMarkets.length > 0 ? (
            <select
              className="site-check-market-select"
              value={marketCode}
              onChange={(e) => {
                const opt = profile.alternateMarkets.find((m) => m.countryCode === e.target.value);
                setMarketCode(e.target.value);
                setMarketLabel(opt?.countryLabel ?? profile.targetMarket.countryLabel);
              }}
            >
              <option value={profile.targetMarket.countryCode}>{profile.targetMarket.countryLabel}</option>
              {profile.alternateMarkets.map((m) => (
                <option key={m.countryCode} value={m.countryCode}>
                  {m.countryLabel}
                </option>
              ))}
            </select>
          ) : (
            <input
              className="site-check-market-input"
              value={marketLabel}
              onChange={(e) => setMarketLabel(e.target.value)}
              placeholder={locale === "en" ? "Region or country" : "אזור או מדינה"}
            />
          )}
          <button type="submit" className="btn btn-primary">
            {locale === "en" ? "Continue visibility check" : "המשיכו לבדיקת נראות"}
          </button>
        </form>
      </section>
    );
  }

  if (visibilityStatus === "running" || (visibilityStatus === "idle" && !profile.needsMarketConfirmation)) {
    return (
      <div className="site-check-running site-check-running--visibility" role="status">
        <span className="site-check-spinner" aria-hidden="true" />
        <p>{locale === "en" ? "Checking visibility in search and AI…" : "בודקים נראות בחיפוש וב־AI…"}</p>
      </div>
    );
  }

  if (visibilityStatus === "error") {
    return (
      <ButtonRetry
        locale={locale}
        message={visibilityError || copy.errorGeneric}
        onRetry={onRetry}
      />
    );
  }

  if (!visibility) return null;

  const aiUnavailable = aiAnswersUnavailable(visibility.aiQueries);
  const googleUnavailable = !visibility.googleSearch;
  const shownProfiles = visibility.profiles.filter((profile) => profile.status !== "not_found");
  const googleInsight =
    visibility.googleSearch &&
    googleVisibilityInsight({
      locale,
      siteKind: siteReport.siteKind,
      rows: visibility.googleSearch.rows,
      homeUrl: siteReport.homeUrl,
      partialScan: visibility.partial,
    });

  return (
    <div className="site-check-visibility-stack">
      <header className="site-check-visibility-header">
        <p className="site-check-results-kicker">
          {locale === "en" ? `Visibility check results for ${reportTitle}` : `תוצאות הבדיקה של ${reportTitle}`}
        </p>
        <p className="site-check-market-line">
          {locale === "en" ? "Market checked: " : "שוק שנבדק: "}
          <strong>{visibility.profile.targetMarket.label}</strong>
        </p>
      </header>

      <section className="site-check-primary-insight" aria-labelledby="site-check-insight-title">
        <h2 id="site-check-insight-title" className="site-check-insight-headline">
          {visibility.primaryInsight.headline}
        </h2>
        <p className="site-check-insight-detail">{visibility.primaryInsight.detail}</p>
      </section>

      {visibility.isDemoData && <p className="site-check-demo-flag">{copy.visibilityDemoNote}</p>}

      {!aiUnavailable && (
        <section className="site-check-visibility-ai" aria-labelledby="site-check-ai-title">
          <h3 id="site-check-ai-title">{locale === "en" ? "OpenAI answers" : "תשובות OpenAI"}</h3>
          <p className="site-check-ai-discovery">{visibility.aiDiscovery.headline}</p>
          <p className="site-check-ai-discovery-note">{visibility.aiDiscovery.detail}</p>
          <p className="site-check-ai-brand-headline">{visibility.aiBrand.headline}</p>
          <p className="site-check-ai-brand-detail">{visibility.aiBrand.detail}</p>

          <ul className="site-check-ai-query-list">
            {visibility.aiQueries.map((row) => (
              <li key={row.id} className="site-check-ai-query-item">
                <details>
                  <summary>
                    <span className="site-check-ai-query-kind">
                      {row.kind === "brand_recognition"
                        ? locale === "en"
                          ? "Brand"
                          : "זיהוי לפי שם"
                        : locale === "en"
                          ? "Discovery"
                          : "גילוי"}
                    </span>
                    <span dir="auto">{row.query}</span>
                  </summary>
                  <p className="site-check-ai-query-meta" dir="ltr">
                    {row.provider} · {new Date(row.checkedAt).toLocaleString(locale === "en" ? "en-GB" : "he-IL")}
                  </p>
                  {(row.kind === "discovery_problem" || row.kind === "discovery_commercial") &&
                  row.businessMentioned !== null ? (
                    <p className="site-check-ai-query-flags">
                      {locale === "en" ? "Business mentioned: " : "העסק הוזכר: "}
                      {row.businessMentioned
                        ? locale === "en"
                          ? "yes"
                          : "כן"
                        : locale === "en"
                          ? "no"
                          : "לא"}
                      {" · "}
                      {locale === "en" ? "Official site cited: " : "האתר צוטט: "}
                      {row.officialSiteCited
                        ? locale === "en"
                          ? "yes"
                          : "כן"
                        : locale === "en"
                          ? "no"
                          : "לא"}
                    </p>
                  ) : null}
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
              </li>
            ))}
          </ul>
        </section>
      )}

      {(aiUnavailable || googleUnavailable) && (
        <p className="site-check-visibility-unavailable" role="status">
          {aiUnavailable && googleUnavailable
            ? locale === "en"
              ? "AI answers and Google rankings were not checked."
              : "תשובות AI ודירוגים בחיפוש Google לא נבדקו."
            : aiUnavailable
              ? copy.visibilityAiUnavailable
              : copy.visibilityGoogleUnavailable}
        </p>
      )}

      {visibility.googleSearch ? (
        <section className="site-check-google-visibility" aria-labelledby="site-check-google-title">
          <h3 id="site-check-google-title">
            {locale === "en" ? "Google organic search" : "חיפוש אורגני בגוגל"}
          </h3>
          <ul className="site-check-google-organic-list">
            {visibility.googleSearch.rows.map((row) => {
              const organic = formatOrganicRowDisplay(row, locale);
              return (
                <li key={row.query}>
                  <p className="site-check-google-query" dir="auto">
                    <strong>{row.query}</strong>
                  </p>
                  <p>
                    {organic.text}
                    {organic.url ? (
                      <>
                        {" "}
                        <a href={organic.url} dir="ltr">
                          {locale === "en" ? "View page" : "לעמוד"}
                        </a>
                      </>
                    ) : null}
                  </p>
                  <p className="site-check-google-ai-overview">
                    {locale === "en" ? "Google AI overview: " : "סקירת AI של גוגל: "}
                    {formatAiOverviewStatus(row.aiStatus, locale)}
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
          {visibility.googleSearch.providerCostUsd != null ? (
            <p className="site-check-visibility-cost" dir="ltr">
              {copy.visibilityProviderCost} ${visibility.googleSearch.providerCostUsd.toFixed(4)}
            </p>
          ) : null}
        </section>
      ) : null}

      {visibility.visibilityUsage ? (
        <p className="site-check-visibility-quota" role="status">
          {locale === "en"
            ? `Paid checks today: ${visibility.visibilityUsage.used} / ${visibility.visibilityUsage.limit} (applies to this full report).`
            : `בדיקות בתשלום היום: ${visibility.visibilityUsage.used} מתוך ${visibility.visibilityUsage.limit} (לכל דוח מלא).`}
        </p>
      ) : null}

      <section className="site-check-profiles" aria-labelledby="site-check-profiles-title">
        <h3 id="site-check-profiles-title">{locale === "en" ? "Public profiles" : "פרופילים ציבוריים"}</h3>
        <ul>
          {shownProfiles.map((p) => (
            <li key={p.platform}>
              <strong>{p.platform}</strong> — {p.status === "needs_verification"
                ? locale === "en" ? "Possible match · needs verification" : "התאמה אפשרית, נדרש אימות"
                : p.evidence}
              {p.url ? (
                <>
                  {" "}
                  <a href={p.url} dir="ltr">
                    {locale === "en" ? "Open" : "פתיחה"}
                  </a>
                </>
              ) : null}
            </li>
          ))}
        </ul>
        {shownProfiles.length === 0 && (
          <p>{locale === "en" ? "No profile links were found in this check." : "לא נמצאו קישורים לפרופילים בבדיקה הזו."}</p>
        )}
        <p className="site-check-profiles-note">{visibility.profilesCoverageNote}</p>
      </section>

      {visibility.recommendations.length > 0 ? (
        <section className="site-check-recs" aria-labelledby="site-check-recs-title">
          <h3 id="site-check-recs-title">{locale === "en" ? "Recommended next steps" : "צעדים מומלצים"}</h3>
          <ol className="site-check-rec-steps">
            {visibility.recommendations.map((rec) => (
              <li key={rec.title}>
                <p className="site-check-finding-headline">{rec.title}</p>
                <p>
                  <strong>{locale === "en" ? "What we saw: " : "מה ראינו: "}</strong>
                  {rec.saw}
                </p>
                <p>
                  <strong>{locale === "en" ? "Where: " : "איפה: "}</strong>
                  {rec.pageUrl ? (
                    <a href={rec.pageUrl} className="site-check-finding-example">
                      {rec.where}
                    </a>
                  ) : (
                    rec.where
                  )}
                </p>
              </li>
            ))}
          </ol>
          <p className="site-check-visibility-cta-bridge">{copy.visibilityConsultBridge}</p>
        </section>
      ) : null}

      {visibility.nameConfusionNote ? (
        <p className="site-check-name-confusion" role="status">
          {visibility.nameConfusionNote}
        </p>
      ) : null}
    </div>
  );
}

function ButtonRetry({
  locale,
  message,
  onRetry,
}: {
  locale: "he" | "en";
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="site-check-error-block">
      <p className="site-check-alert site-check-alert--error" role="alert">
        {message}
      </p>
      {onRetry ? (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          {locale === "en" ? "Try again" : "נסו שוב"}
        </button>
      ) : null}
    </div>
  );
}