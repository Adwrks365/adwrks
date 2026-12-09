"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { getTrackingTagsToolCopy } from "@/lib/tools/wave2-scan-tool-copy";
import { normalizePageSpeedTargetUrl } from "@/lib/pagespeed/validate-url";
import { TRACKING_SYSTEM_META } from "@/lib/tracking-tags/system-meta";
import type { DetectionStatus, TrackingSystemResult, TrackingTagsScanResult } from "@/lib/tracking-tags/types";
import {
  ScanInputSection,
  ScanKpiGrid,
  ScanReportHeader,
  ScanReportSection,
} from "@/components/tools/professional-scan/ScanReportShell";

const STATUS_COPY: Record<DetectionStatus, Record<Locale, string>> = {
  detected: { he: "זוהתה בקוד האתר", en: "Detected in site code" },
  partial: { he: "זוהו סימנים למערכת", en: "Partial signals found" },
  not_found: { he: "לא זוהתה בבדיקה", en: "Not found in this scan" },
  unverified: { he: "לא ניתן היה לאמת", en: "Could not verify" },
};

type Props = { locale?: Locale };

export function TrackingTagsTool({ locale = "he" }: Props) {
  const copy = getTrackingTagsToolCopy(locale);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<TrackingTagsScanResult | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [limit, setLimit] = useState(5);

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
    <div className="pro-scan-tool">
      <ScanInputSection
        locale={locale}
        urlLabel={copy.ui.urlLabel}
        urlHint={copy.ui.urlHint}
        submitLabel={copy.ui.submit}
        loadingLabel={copy.ui.loading}
        remainingText={remainingText}
        error={error}
        url={url}
        onUrlChange={setUrl}
        onSubmit={onSubmit}
        loading={loading}
      />

      {report && report.ok ? (
        <ScanReportSection>
          <ScanReportHeader
            locale={locale}
            finalUrl={report.finalUrl}
            scannedPages={report.scannedPages}
            statusLabel={locale === "he" ? "הושלם" : "Complete"}
          />
          <ScanKpiGrid
            items={[
              { label: locale === "he" ? "זוהו בקוד" : "Detected", value: report.summaryDetected, tone: "ok" },
              { label: locale === "he" ? "סימנים חלקיים" : "Partial", value: report.summaryPartial, tone: "warn" },
              {
                label: locale === "he" ? "לא בבדיקה" : "Not in scan",
                value: report.summaryNotInScan,
                tone: "muted",
              },
              {
                label: locale === "he" ? "לא אומתו" : "Unverified",
                value: report.summaryUnverified,
                tone: "muted",
              },
            ]}
          />
          <ul className="pro-scan-system-grid">
            {report.systems.map((system) => (
              <SystemCard key={system.id} system={system} locale={locale} />
            ))}
          </ul>
          <section className="pro-scan-limits">
            <h3 className="pro-scan-section-title">{locale === "he" ? "מגבלות הבדיקה" : "Scan limits"}</h3>
            <ul>
              {(locale === "he" ? report.limitationsHe : report.limitationsEn).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        </ScanReportSection>
      ) : null}
    </div>
  );
}

function SystemCard({ system, locale }: { system: TrackingSystemResult; locale: Locale }) {
  const meta = TRACKING_SYSTEM_META[system.id];
  const showTip =
    system.status === "partial" || system.status === "detected"
      ? locale === "he"
        ? system.tipHe
        : system.tipEn
      : null;

  return (
    <li className={`pro-scan-system-card pro-scan-system-card--${system.status}`}>
      <div className="pro-scan-system-card__head">
        <span className="pro-scan-system-card__glyph" aria-hidden>
          {meta.glyph}
        </span>
        <div>
          <h3 className="pro-scan-system-card__title">{locale === "he" ? meta.nameHe : meta.nameEn}</h3>
          <p className="pro-scan-system-card__status">{STATUS_COPY[system.status][locale]}</p>
        </div>
      </div>
      <p className="pro-scan-system-card__blurb">{locale === "he" ? meta.blurbHe : meta.blurbEn}</p>
      {system.publicId && (system.status === "detected" || system.status === "partial") ? (
        <p className="pro-scan-system-card__id">
          {locale === "he" ? "מזהה שנראה בקוד: " : "ID seen in code: "}
          <code dir="ltr">{system.publicId}</code>
        </p>
      ) : null}
      {system.evidence[0] ? (
        <p className="pro-scan-system-card__evidence">
          {locale === "he" ? "ראיה: " : "Evidence: "}
          <span dir="ltr">{system.evidence[0].summary.slice(0, 72)}</span>
        </p>
      ) : null}
      {showTip ? <p className="pro-scan-system-card__tip">{showTip}</p> : null}
    </li>
  );
}