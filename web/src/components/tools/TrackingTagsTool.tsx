"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { getTrackingTagsToolCopy } from "@/lib/tools/wave2-scan-tool-copy";
import { normalizePageSpeedTargetUrl } from "@/lib/pagespeed/validate-url";
import type { TrackingSystemResult, TrackingTagsScanResult } from "@/lib/tracking-tags/types";

const STATUS_LABEL: Record<string, Record<Locale, string>> = {
  detected: { he: "זוהה בקוד", en: "Detected in HTML" },
  partial: { he: "סימנים חלקיים", en: "Partial signals" },
  not_found: { he: "לא בבדיקה", en: "Not in scan" },
  unverified: { he: "לא ניתן לאמת", en: "Unverified" },
};

type Props = { locale?: Locale };

export function TrackingTagsTool({ locale = "he" }: Props) {
  const copy = getTrackingTagsToolCopy(locale);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<TrackingTagsScanResult | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [limit, setLimit] = useState(10);

  const refreshQuota = useCallback(async () => {
    const res = await fetch("/api/tracking-tags/", { method: "GET" });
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
      const res = await fetch("/api/tracking-tags/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        report: TrackingTagsScanResult;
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
            inputMode="url"
            placeholder={copy.ui.urlHint}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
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
              ? `זוהו ${report.summaryDetected} מערכות · ${report.summaryPartial} חלקיות · ${report.scannedPages} עמוד`
              : `${report.summaryDetected} detected · ${report.summaryPartial} partial · ${report.scannedPages} page(s)`}
          </p>
          <ul className="wave2-scan-cards">
            {report.systems
              .filter((s) => s.status !== "not_found" || ["ga4", "gtm", "meta_pixel", "google_ads"].includes(s.id))
              .map((s) => (
                <SystemCard key={s.id} system={s} locale={locale} />
              ))}
          </ul>
          <ul className="wave2-scan-limits-list">
            {(locale === "he" ? report.limitationsHe : report.limitationsEn).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function SystemCard({ system, locale }: { system: TrackingSystemResult; locale: Locale }) {
  const name = system.id.replace(/_/g, " ");
  return (
    <li className={`wave2-scan-card wave2-scan-card--${system.status}`}>
      <h3 className="wave2-scan-card-title">{name}</h3>
      <p className="wave2-scan-card-status">{STATUS_LABEL[system.status]?.[locale] ?? system.status}</p>
      {system.publicId ? (
        <p className="wave2-scan-card-id">
          {locale === "he" ? "מזהה: " : "ID: "}
          <code>{system.publicId}</code>
        </p>
      ) : null}
      <p className="wave2-scan-card-meaning">{locale === "he" ? system.meaningHe : system.meaningEn}</p>
      {system.evidence.length > 0 ? (
        <p className="wave2-scan-card-evidence">
          {locale === "he" ? "ראיה: " : "Evidence: "}
          {system.evidence[0]!.summary.slice(0, 72)}
        </p>
      ) : null}
      <p className="wave2-scan-card-tip">{locale === "he" ? system.tipHe : system.tipEn}</p>
    </li>
  );
}