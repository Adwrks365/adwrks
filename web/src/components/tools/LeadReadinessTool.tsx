"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { getLeadReadinessToolCopy } from "@/lib/tools/wave2-scan-tool-copy";
import { normalizePageSpeedTargetUrl } from "@/lib/pagespeed/validate-url";
import type { LeadFinding, LeadReadinessScanResult } from "@/lib/lead-readiness/types";
import {
  ScanInputSection,
  ScanKpiGrid,
  ScanReportHeader,
  ScanReportSection,
} from "@/components/tools/professional-scan/ScanReportShell";
import { ScanScoreMeter } from "@/components/tools/professional-scan/ScanScoreMeter";

const SITE_KIND_LABEL: Record<string, Record<Locale, string>> = {
  landing: { he: "דף נחיתה", en: "Landing page" },
  store: { he: "חנות", en: "Store" },
  service: { he: "אתר שירותים", en: "Services site" },
  general: { he: "אתר כללי", en: "General site" },
};

const CHANNEL_LABEL: Record<string, Record<Locale, string>> = {
  tel: { he: "טלפון לחיצה", en: "Click-to-call" },
  whatsapp: { he: "וואטסאפ", en: "WhatsApp" },
  email: { he: "אימייל", en: "Email" },
  form: { he: "טופס", en: "Form" },
  contact_page: { he: "עמוד יצירת קשר", en: "Contact page" },
  cta: { he: "כפתורי פעולה", en: "CTA" },
  purchase_path: { he: "נתיב רכישה", en: "Purchase path" },
};

type Props = { locale?: Locale };

export function LeadReadinessTool({ locale = "he" }: Props) {
  const copy = getLeadReadinessToolCopy(locale);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<LeadReadinessScanResult | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [limit, setLimit] = useState(5);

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
            statusLabel={SITE_KIND_LABEL[report.siteKind]?.[locale] ?? report.siteKind}
          />
          <ScanScoreMeter locale={locale} score={report.readinessScore} />
          <p className="pro-scan-score-disclaimer" role="note">
            {locale === "he"
              ? "הציון משקף רק את הקטעים שנבדקו בסריקה האוטומטית — לא אימות טפסים, לא שיעור המרות ולא חוויית משתמש מלאה. גם 100/100 אינו הוכחה שהאתר מושלם."
              : "This score reflects only what the automated scan checked — not verified form delivery, conversion rate, or full UX. Even 100/100 is not proof of a perfect site."}
          </p>
          <ScanKpiGrid
            items={[
              { label: locale === "he" ? "ערוצי פנייה" : "Channels", value: report.channels.length, tone: "default" },
              { label: locale === "he" ? "עמודים" : "Pages", value: report.scannedPages, tone: "muted" },
              {
                label: locale === "he" ? "כיסוי מקסימלי" : "Max in scan",
                value: report.scoreMaxReachable,
                tone: "muted",
              },
            ]}
          />
          <p className="pro-scan-score-formula">
            {locale === "he" ? report.scoreFormulaHe : report.scoreFormulaEn}
          </p>
          {report.scoreConfidence === "limited" ? (
            <p className="pro-scan-score-note" role="status">
              {locale === "he"
                ? "הציון מבוסס על אותות בדפים שנסרקו בלבד — לא אימות איכות ההמרה בפועל."
                : "Score reflects signals on scanned pages only — not real conversion quality."}
            </p>
          ) : null}
          <FindingBlock title={locale === "he" ? "פירוט הציון" : "Score breakdown"}>
            <ul className="pro-scan-breakdown">
              {report.scoreBreakdown.map((line) => (
                <li key={line.id}>
                  <span>{locale === "he" ? line.labelHe : line.labelEn}</span>
                  <span dir="ltr">
                    {line.points}/{line.maxPoints}
                  </span>
                </li>
              ))}
            </ul>
          </FindingBlock>
          <FindingBlock title={locale === "he" ? "עמודים שנסרקו" : "Pages scanned"}>
            <ul className="pro-scan-url-list">
              {report.scannedPageUrls.map((u) => (
                <li key={u} dir="ltr">
                  {u}
                </li>
              ))}
            </ul>
          </FindingBlock>
          <FindingBlock title={locale === "he" ? "דרכי יצירת קשר" : "Contact channels"}>
            <ul className="pro-scan-channels">
              {report.channels.map((c) => (
                <li key={c}>{CHANNEL_LABEL[c]?.[locale] ?? c}</li>
              ))}
            </ul>
          </FindingBlock>
          <FindingList title={locale === "he" ? "חוזקות" : "Strengths"} items={report.positives} locale={locale} />
          <FindingList title={locale === "he" ? "נקודות לשיפור" : "Issues"} items={report.issues} locale={locale} />
          <FindingList
            title={locale === "he" ? "המלצות" : "Recommendations"}
            items={report.recommendations}
            locale={locale}
          />
          <FindingList
            title={locale === "he" ? "בדיקות שלא בוצעו" : "Not verified in this scan"}
            items={report.unverifiedChecks}
            locale={locale}
          />
          <section className="pro-scan-limits">
            <h3 className="pro-scan-section-title">{locale === "he" ? "מגבלות" : "Limits"}</h3>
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

function FindingBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="pro-scan-block">
      <h3 className="pro-scan-section-title">{title}</h3>
      {children}
    </section>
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
    <section className="pro-scan-findings">
      <h3 className="pro-scan-section-title">{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={`${title}-${item.id}`}>
            <strong>{locale === "he" ? item.titleHe : item.titleEn}</strong>
            <span> — {locale === "he" ? item.detailHe : item.detailEn}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}