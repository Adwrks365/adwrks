"use client";

import type { ReactNode } from "react";
import type { Locale } from "@/i18n/routing";
import { displayHostReadable } from "@/lib/site-check/display-url";

export function ScanInputSection({
  locale,
  urlLabel,
  urlHint,
  submitLabel,
  loadingLabel,
  remainingText,
  error,
  url,
  onUrlChange,
  onSubmit,
  loading,
  children,
}: {
  locale: Locale;
  urlLabel: string;
  urlHint: string;
  submitLabel: string;
  loadingLabel: string;
  remainingText?: string;
  error?: string | null;
  url: string;
  onUrlChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  children?: ReactNode;
}) {
  return (
    <form className="pro-scan-input" onSubmit={onSubmit}>
      <label className="pro-scan-input__label">
        <span>{urlLabel}</span>
        <input
          className="pro-scan-input__field"
          type="url"
          inputMode="url"
          placeholder={urlHint}
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          disabled={loading}
        />
      </label>
      <button type="submit" className="btn btn-primary btn-lg pro-scan-input__submit" disabled={loading}>
        {loading ? loadingLabel : submitLabel}
      </button>
      {remainingText ? <p className="pro-scan-input__quota">{remainingText}</p> : null}
      {error ? (
        <p className="pro-scan-input__error" role="alert">
          {error}
        </p>
      ) : null}
      {children}
    </form>
  );
}

export function ScanReportSection({ children }: { children: ReactNode }) {
  return (
    <section className="pro-scan-report-band" aria-live="polite">
      <div className="pro-scan-report-inner">{children}</div>
    </section>
  );
}

export function ScanReportHeader({
  locale,
  finalUrl,
  scannedPages,
  statusLabel,
}: {
  locale: Locale;
  finalUrl: string;
  scannedPages: number;
  statusLabel: string;
}) {
  const host = displayHostReadable(finalUrl);
  return (
    <header className="pro-scan-report-header">
      <p className="pro-scan-report-eyebrow">{locale === "he" ? "דוח סריקה" : "Scan report"}</p>
      <h2 className="pro-scan-report-title" dir="ltr">
        {host}
      </h2>
      <p className="pro-scan-report-meta">
        {locale === "he"
          ? `${scannedPages} עמודים נסרקו · ${statusLabel}`
          : `${scannedPages} page(s) scanned · ${statusLabel}`}
      </p>
    </header>
  );
}

export function ScanKpiGrid({ items }: { items: { label: string; value: string | number; tone?: string }[] }) {
  return (
    <ul className="pro-scan-kpi-grid">
      {items.map((item) => (
        <li key={item.label} className={`pro-scan-kpi pro-scan-kpi--${item.tone ?? "default"}`}>
          <span className="pro-scan-kpi__value">{item.value}</span>
          <span className="pro-scan-kpi__label">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}