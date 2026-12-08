"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { calculateRoas } from "@/lib/calculators/ad-metrics";
import { getRoasCalculatorLabels } from "@/lib/calculators/ad-metrics-labels";
import {
  formatCalculatorDecimal,
  formatCalculatorMoney,
  parseCalculatorNumber,
} from "@/lib/calculators/calculator-format";
import { TOOL_ROI_EN_PATH, TOOL_ROI_HE_PATH } from "@/lib/tools/paths";

type Props = { locale?: Locale; embedded?: boolean };

export function RoasCalculator({ locale = "he", embedded = false }: Props) {
  const labels = getRoasCalculatorLabels(locale);
  const numberLocale = locale === "en" ? "en-US" : "he-IL";
  const dir = locale === "en" ? "ltr" : "rtl";
  const roiHref = locale === "en" ? TOOL_ROI_EN_PATH : TOOL_ROI_HE_PATH;

  const [adSpend, setAdSpend] = useState("1000");
  const [revenue, setRevenue] = useState("4000");
  const [targetRoas, setTargetRoas] = useState("");

  const result = useMemo(() => {
    const targetRaw = parseCalculatorNumber(targetRoas);
    return calculateRoas(
      parseCalculatorNumber(adSpend),
      parseCalculatorNumber(revenue),
      targetRoas.trim() ? targetRaw : null,
    );
  }, [adSpend, revenue, targetRoas]);

  return (
    <div className={`adcalc-root${embedded ? " adcalc-root--embedded" : ""}`} dir={dir}>
      <div className="adcalc-split">
        <div className="adcalc-form">
          <label className="rcalc-field">
            <span className="rcalc-label">{labels.adSpend}</span>
            <span className="rcalc-hint">{labels.adSpendHint}</span>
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
            <span className="rcalc-label">{labels.revenue}</span>
            <span className="rcalc-hint">{labels.revenueHint}</span>
            <input
              className="rcalc-input"
              type="number"
              min={0}
              inputMode="decimal"
              value={revenue}
              onChange={(e) => setRevenue(e.target.value)}
            />
          </label>
          <label className="rcalc-field">
            <span className="rcalc-label">
              {labels.targetRoas} <span className="adcalc-optional">({labels.targetOptional})</span>
            </span>
            <span className="rcalc-hint">{labels.targetRoasHint}</span>
            <input
              className="rcalc-input"
              type="number"
              min={0}
              step="0.1"
              inputMode="decimal"
              value={targetRoas}
              onChange={(e) => setTargetRoas(e.target.value)}
            />
          </label>
        </div>

        <section className="adcalc-results" aria-live="polite">
          <h4 className="rcalc-results-title">{labels.resultsTitle}</h4>
          {result ? (
            <>
              <dl className="rcalc-metrics adcalc-metrics--stack">
                <div className="rcalc-metric rcalc-metric--highlight">
                  <dt>{labels.multiplier}</dt>
                  <dd>{formatCalculatorDecimal(result.multiplier, 2)}×</dd>
                </div>
                <div className="rcalc-metric">
                  <dt>{labels.percent}</dt>
                  <dd>{Math.round(result.percent)}%</dd>
                </div>
                {result.targetRevenue != null ? (
                  <div className="rcalc-metric">
                    <dt>{labels.targetRevenueLabel}</dt>
                    <dd>{formatCalculatorMoney(result.targetRevenue, numberLocale)}</dd>
                  </div>
                ) : null}
              </dl>
              <div className="adcalc-callout">
                <p className="adcalc-callout-title">{labels.meaningTitle}</p>
                <p className="adcalc-callout-body">{labels.meaningBody}</p>
                <p className="adcalc-related-inline">
                  <Link href={roiHref} prefetch={false}>
                    {labels.roiLink}
                  </Link>
                </p>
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