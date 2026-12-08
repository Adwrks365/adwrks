"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { getLeadReadinessToolCopy } from "@/lib/tools/wave2-scan-tool-copy";
import { normalizePageSpeedTargetUrl } from "@/lib/pagespeed/validate-url";
import type { LeadFinding, LeadReadinessScanResult } from "@/lib/lead-readiness/types";

const SITE_KIND_LABEL: Record<string, Record<Locale, string>> = {
  landing: { he: "דף נחיתה", en: "Landing page" },
  store: { he: "חנות", en: "Store" },
  service: { he: "אתר שירותים", en: "Services site" },
  general: { he: "אתר כללי", en: "General site" },
};

type Props = { locale?: Locale };

export function LeadReadinessTool({ locale = "he" }: Props) {
  const copy = getLeadReadinessToolCopy(locale);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<LeadReadinessScanResult | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [limit, setLimit] = useState(10);

  const refreshQuota = useCallback(async () => {
    const res = await fetch("/api/lead-readiness/", { method: "GET" });
    if (!res.ok) return;
    const data = (await res.json()) as { ok: boolean; remaining: number; limit: number };
    if (data.ok) {
      setRemaining(data.remaining);
      setLimit(data.limit);
    }
  }, []);

  useEffect(() => {
    void refreshQuota();
  }, [refreshQuota]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!normalizePageSpeedTargetUrl(url)) {
      setError(copy.ui.errorInvalidUrl);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/lead-readiness/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        report: LeadReadinessScanResult;
        limit?: number;
        remaining?: number;
      };
      if (data.limit != null) setLimit(data.limit);
      if (data.remaining != null) setRemaining(data.remaining);
      if (!res.ok || !data.report?.ok) {
        if (data.message === "daily_limit") setError(copy.ui.errorLimit.replace("{limit}", String(data.limit ?? limit)));
        else if (data.message === "service_unavailable") setError(copy.ui.errorUnavailable);
        else setError(copy.ui.errorGeneric);
        setReport(null);
        return;
      }
      setReport(data.report);
    } catch {
      setError(copy.ui.errorGeneric);
    } finally {
      setLoading(false);
    }
  }

  const remainingText =
    remaining === null
      ? ""
      : copy.ui.remaining.replace("{count}", String(remaining)).replace("{limit}", String(limit));

  return (
    <div className="wave2-scan-tool">
      <form className="wave2-scan-form" onSubmit={onSubmit}>
        <label className="wave2-scan-label">
          <span>{copy.ui.urlLabel}</span>
          <input
            className="wave2-scan-input"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={copy.ui.urlHint}
            disabled={loading}
          />
        </label>
        <button type="submit" className="btn btn-primary btn-lg wave2-scan-submit" disabled={loading}>
          {loading ? copy.ui.loading : copy.ui.submit}
        </button>
        {remainingText ? <p className="wave2-scan-quota">{remainingText}</p> : null}
        {error ? <p className="wave2-scan-error" role="alert">{error}</p> : null}
      </form>

      {report && report.ok ? (
        <div className="wave2-scan-results" aria-live="polite">
          <p className="wave2-scan-summary">
            {locale === "he"
              ? `סוג אתר: ${SITE_KIND_LABEL[report.siteKind]?.he ?? report.siteKind} · ${report.scannedPages} עמודים`
              : `Site: ${SITE_KIND_LABEL[report.siteKind]?.en ?? report.siteKind} · ${report.scannedPages} page(s)`}
          </p>
          {report.readinessScore != null ? (
            <p className="wave2-scan-score">
              {locale === "he" ? "ציון מוכנות (אוטומטי): " : "Readiness score (auto): "}
              <strong>{report.readinessScore}</strong>/100
            </p>
          ) : null}
          <p className="wave2-scan-formula">
            {locale === "he" ? report.scoreFormulaHe : report.scoreFormulaEn}
          </p>
          <FindingList title={locale === "he" ? "חוזקות" : "Strengths"} items={report.positives} locale={locale} />
          <FindingList title={locale === "he" ? "לשיפור" : "To improve"} items={report.issues} locale={locale} />
          <FindingList
            title={locale === "he" ? "שלושה צעדים" : "Top three"}
            items={report.topImprovements}
            locale={locale}
          />
        </div>
      ) : null}
    </div>
  );
}

function FindingList({
  title,
  items,
  locale,
}: {
  title: string;
  items: LeadFinding[];
  locale: Locale;
}) {
  if (!items.length) return null;
  return (
    <section className="wave2-scan-findings">
      <h3 className="wave2-scan-findings-title">{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item.titleEn}>
            <strong>{locale === "he" ? item.titleHe : item.titleEn}</strong>
            <span> — {locale === "he" ? item.detailHe : item.detailEn}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}