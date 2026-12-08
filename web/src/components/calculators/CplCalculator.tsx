"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { calculateCpl } from "@/lib/calculators/ad-metrics";
import { getCplCalculatorLabels } from "@/lib/calculators/ad-metrics-labels";
import { formatCalculatorMoney, parseCalculatorNumber } from "@/lib/calculators/calculator-format";

type Props = { locale?: Locale; embedded?: boolean };

export function CplCalculator({ locale = "he", embedded = false }: Props) {
  const labels = getCplCalculatorLabels(locale);
  const numberLocale = locale === "en" ? "en-US" : "he-IL";
  const dir = locale === "en" ? "ltr" : "rtl";

  const [adSpend, setAdSpend] = useState("5000");
  const [leads, setLeads] = useState("100");
  const [closeRate, setCloseRate] = useState("12");
  const [avgRevenue, setAvgRevenue] = useState("2500");

  const result = useMemo(() => {
    const close = closeRate.trim() ? parseCalculatorNumber(closeRate) : null;
    const avg = avgRevenue.trim() ? parseCalculatorNumber(avgRevenue) : null;
    return calculateCpl(parseCalculatorNumber(adSpend), parseCalculatorNumber(leads), close, avg);
  }, [adSpend, leads, closeRate, avgRevenue]);

  return (
    <div className={`adcalc-root${embedded ? " adcalc-root--embedded" : ""}`} dir={dir}>
      <div className="adcalc-split">
        <div className="adcalc-form">
          <label className="rcalc-field">
            <span className="rcalc-label">{labels.adSpend}</span>
            <input
              className="rcalc-input"
              type="number"
              min={0}
              inputMode="decimal"
              value={adSpend}
              onChange={(e) => setAdSpend(e.target.value)}
            />
          </label>
          <label className="rcalc-field">
            <span className="rcalc-label">{labels.leads}</span>
            <input
              className="rcalc-input"
              type="number"
              min={0}
              inputMode="decimal"
              value={leads}
              onChange={(e) => setLeads(e.target.value)}
            />
          </label>
          <label className="rcalc-field">
            <span className="rcalc-label">
              {labels.closeRate}{" "}
              <span className="adcalc-optional">({labels.closeOptional})</span>
            </span>
            <input
              className="rcalc-input"
              type="number"
              min={0}
              max={100}
              inputMode="decimal"
              value={closeRate}
              onChange={(e) => setCloseRate(e.target.value)}
            />
          </label>
          <label className="rcalc-field">
            <span className="rcalc-label">
              {labels.avgRevenue}{" "}
              <span className="adcalc-optional">({labels.avgOptional})</span>
            </span>
            <input
              className="rcalc-input"
              type="number"
              min={0}
              inputMode="decimal"
              value={avgRevenue}
              onChange={(e) => setAvgRevenue(e.target.value)}
            />
          </label>
        </div>

        <section className="adcalc-results" aria-live="polite">
          <h4 className="rcalc-results-title">{labels.resultsTitle}</h4>
          {result ? (
            <>
              <dl className="rcalc-metrics adcalc-metrics--stack">
                <div className="rcalc-metric rcalc-metric--highlight">
                  <dt>{labels.cpl}</dt>
                  <dd>{formatCalculatorMoney(result.cpl, numberLocale)}</dd>
                </div>
                {result.customers != null ? (
                  <div className="rcalc-metric">
                    <dt>{labels.customers}</dt>
                    <dd>{result.customers.toFixed(1)}</dd>
                  </div>
                ) : null}
                {result.cac != null ? (
                  <div className="rcalc-metric">
                    <dt>{labels.cac}</dt>
                    <dd>{formatCalculatorMoney(result.cac, numberLocale)}</dd>
                  </div>
                ) : null}
                {result.estimatedRevenue != null ? (
                  <div className="rcalc-metric">
                    <dt>{labels.estimatedRevenue}</dt>
                    <dd>{formatCalculatorMoney(result.estimatedRevenue, numberLocale)}</dd>
                  </div>
                ) : null}
              </dl>
              <div className="adcalc-callout">
                <p className="adcalc-callout-title">{labels.termsTitle}</p>
                <p className="adcalc-callout-body">{labels.termsBody}</p>
              </div>
            </>
          ) : (
            <p className="rcalc-results-empty">{labels.empty}</p>
          )}
        </section>
      </div>
      <p className="rcalc-disclaimer">{labels.disclaimer}</p>
    </div>
  );
}