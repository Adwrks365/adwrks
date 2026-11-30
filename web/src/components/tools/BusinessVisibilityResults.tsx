"use client";

import { FormEvent, useState } from "react";
import type { SiteCheckCopy } from "@/lib/pages/site-check/copy";
import { aiAnswersUnavailable } from "@/lib/business-visibility/availability";
import type { BusinessProfile, BusinessVisibilityReport } from "@/lib/business-visibility/types";
import type { SiteCheckReport } from "@/lib/site-check/types";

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

      <section className="site-check-visibility-ai" aria-labelledby="site-check-ai-title">
        <h3 id="site-check-ai-title">{locale === "en" ? "AI & web visibility" : "נראות ב־AI וברשת"}</h3>
        <p className="site-check-ai-discovery">{visibility.aiDiscovery.headline}</p>
        <p className="site-check-ai-discovery-note">{visibility.aiDiscovery.detail}</p>
        <p className="site-check-ai-brand-headline">{visibility.aiBrand.headline}</p>
        <p className="site-check-ai-brand-detail">{visibility.aiBrand.detail}</p>
        {aiUnavailable ? (
          <p className="site-check-visibility-unavailable" role="status">
            {copy.visibilityAiUnavailable}
          </p>
        ) : null}
        {visibility.isDemoData ? <p className="site-check-demo-flag">{copy.visibilityDemoNote}</p> : null}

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

      {googleUnavailable ? (
        <p className="site-check-visibility-unavailable" role="status">
          {copy.visibilityGoogleUnavailable}
        </p>
      ) : null}

      {visibility.googleSearch ? (
        <section className="site-check-google-visibility" aria-labelledby="site-check-google-title">
          <h3 id="site-check-google-title">
            {locale === "en" ? "Google search (organic + AI overview)" : "גוגל (אורגני + סקירת AI)"}
          </h3>
          <p className="site-check-google-note">
            {locale === "en"
              ? "Separate from Gemini/OpenAI answers above."
              : "נפרד מתשובות Gemini/OpenAI למעלה."}
          </p>
          <table className="site-check-visibility-table">
            <thead>
              <tr>
                <th>{locale === "en" ? "Query" : "שאילתה"}</th>
                <th>{copy.visibilityColOrganic}</th>
                <th>{copy.visibilityColAi}</th>
              </tr>
            </thead>
            <tbody>
              {visibility.googleSearch.rows.map((row) => (
                <tr key={row.query}>
                  <td dir="auto">{row.query}</td>
                  <td dir="ltr">{row.organicPosition ?? "—"}</td>
                  <td>{row.aiStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      <section className="site-check-profiles" aria-labelledby="site-check-profiles-title">
        <h3 id="site-check-profiles-title">{locale === "en" ? "Public profiles" : "פרופילים ציבוריים"}</h3>
        <ul>
          {visibility.profiles.map((p) => (
            <li key={p.platform}>
              <strong>{p.platform}</strong> — {p.evidence}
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
      </section>

      {visibility.opportunities.length > 0 ? (
        <section className="site-check-opportunities" aria-labelledby="site-check-opportunities-title">
          <h3 id="site-check-opportunities-title">
            {locale === "en" ? "Search opportunities" : "הזדמנויות חיפוש"}
          </h3>
          <ul>
            {visibility.opportunities.map((opp) => (
              <li key={opp.headline}>
                <p className="site-check-opp-headline">{opp.headline}</p>
                <p>{opp.customerIntent}</p>
                {opp.pageUrl ? (
                  <a href={opp.pageUrl} className="site-check-finding-example">
                    {opp.pageOrGap}
                  </a>
                ) : (
                  <p>{opp.pageOrGap}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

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
                  {rec.where}
                </p>
                <p className="site-check-recommended-step">{rec.action}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {visibility.nameConfusionNote ? (
        <p className="site-check-name-confusion" role="status">
          {visibility.nameConfusionNote}
        </p>
      ) : null}
      <p className="site-check-profiles-note">{visibility.profilesCoverageNote}</p>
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