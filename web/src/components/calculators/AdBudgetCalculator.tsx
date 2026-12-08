"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/i18n/routing";
import {
  calculateAdBudget,
  calculateAdBudgetScenarios,
  type AdBudgetInput,
} from "@/lib/calculators/ad-metrics";
import { getAdBudgetCalculatorLabels } from "@/lib/calculators/ad-metrics-labels";
import { formatCalculatorMoney, parseCalculatorNumber } from "@/lib/calculators/calculator-format";

type Props = { locale?: Locale; embedded?: boolean };

export function AdBudgetCalculator({ locale = "he", embedded = false }: Props) {
  const labels = getAdBudgetCalculatorLabels(locale);
  const numberLocale = locale === "en" ? "en-US" : "he-IL";
  const dir = locale === "en" ? "ltr" : "rtl";

  const [mode, setMode] = useState<"leads" | "customers">("leads");
  const [targetLeads, setTargetLeads] = useState("40");
  const [targetCustomers, setTargetCustomers] = useState("8");
  const [closeRate, setCloseRate] = useState("20");
  const [cplBase, setCplBase] = useState("75");
  const [cplConservative, setCplConservative] = useState("110");
  const [cplOptimistic, setCplOptimistic] = useState("55");

  const baseInput: AdBudgetInput | null = useMemo(() => {
    if (mode === "leads") {
      const leads = parseCalculatorNumber(targetLeads);
      const cpl = parseCalculatorNumber(cplBase);
      const close = closeRate.trim() ? parseCalculatorNumber(closeRate) : null;
      if (leads <= 0 || cpl <= 0) return null;
      return { mode: "leads", targetLeads: leads, estimatedCpl: cpl, closeRatePercent: close };
    }
    const customers = parseCalculatorNumber(targetCustomers);
    const cpl = parseCalculatorNumber(cplBase);
    const close = parseCalculatorNumber(closeRate);
    if (customers <= 0 || cpl <= 0 || close <= 0) return null;
    return { mode: "customers", targetCustomers: customers, closeRatePercent: close, estimatedCpl: cpl };
  }, [mode, targetLeads, targetCustomers, closeRate, cplBase]);

  const result = useMemo(() => (baseInput ? calculateAdBudget(baseInput) : null), [baseInput]);

  const scenarios = useMemo(() => {
    if (mode !== "leads") return null;
    const leads = parseCalculatorNumber(targetLeads);
    if (leads <= 0) return null;
    return calculateAdBudgetScenarios({
      mode: "leads",
      targetLeads: leads,
      cplConservative: parseCalculatorNumber(cplConservative),
      cplBase: parseCalculatorNumber(cplBase),
      cplOptimistic: parseCalculatorNumber(cplOptimistic),
      closeRatePercent: closeRate.trim() ? parseCalculatorNumber(closeRate) : null,
    });
  }, [mode, targetLeads, cplConservative, cplBase, cplOptimistic, closeRate]);

  const scenarioLabel = (key: "conservative" | "base" | "optimistic") => {
    if (key === "conservative") return labels.conservative;
    if (key === "optimistic") return labels.optimistic;
    return labels.base;
  };

  return (
    <div className={`adcalc-root${embedded ? " adcalc-root--embedded" : ""}`} dir={dir}>
      <div className="adcalc-split">
        <div className="adcalc-form">
          <div className="rcalc-segmented adcalc-mode" role="group" aria-label={labels.modeLeads}>
            <button
              type="button"
              className={`rcalc-segment${mode === "leads" ? " is-active" : ""}`}
              aria-pressed={mode === "leads"}
              onClick={() => setMode("leads")}
            >
              {labels.modeLeads}
            </button>
            <button
              type="button"
              className={`rcalc-segment${mode === "customers" ? " is-active" : ""}`}
              aria-pressed={mode === "customers"}
              onClick={() => setMode("customers")}
            >
              {labels.modeCustomers}
            </button>
          </div>

          {mode === "leads" ? (
            <label className="rcalc-field">
              <span className="rcalc-label">{labels.targetLeads}</span>
              <input
                className="rcalc-input"
                type="number"
                min={0}
                value={targetLeads}
                onChange={(e) => setTargetLeads(e.target.value)}
              />
            </label>
          ) : (
            <>
              <label className="rcalc-field">
                <span className="rcalc-label">{labels.targetCustomers}</span>
                <input
                  className="rcalc-input"
                  type="number"
                  min={0}
                  value={targetCustomers}
                  onChange={(e) => setTargetCustomers(e.target.value)}
                />
              </label>
              <label className="rcalc-field">
                <span className="rcalc-label">{labels.closeRate}</span>
                <input
                  className="rcalc-input"
                  type="number"
                  min={0}
                  max={100}
                  value={closeRate}
                  onChange={(e) => setCloseRate(e.target.value)}
                />
              </label>
            </>
          )}

          <label className="rcalc-field">
            <span className="rcalc-label">{labels.cplBase}</span>
            <input
              className="rcalc-input"
              type="number"
              min={0}
              value={cplBase}
              onChange={(e) => setCplBase(e.target.value)}
            />
          </label>

          {mode === "leads" ? (
            <>
              <label className="rcalc-field">
                <span className="rcalc-label">{labels.closeRate}</span>
                <input
                  className="rcalc-input"
                  type="number"
                  min={0}
                  max={100}
                  value={closeRate}
                  onChange={(e) => setCloseRate(e.target.value)}
                />
              </label>
              <p className="adcalc-section-label">{labels.scenariosTitle}</p>
              <label className="rcalc-field">
                <span className="rcalc-label">{labels.cplConservative}</span>
                <input
                  className="rcalc-input"
                  type="number"
                  min={0}
                  value={cplConservative}
                  onChange={(e) => setCplConservative(e.target.value)}
                />
              </label>
              <label className="rcalc-field">
                <span className="rcalc-label">{labels.cplOptimistic}</span>
                <input
                  className="rcalc-input"
                  type="number"
                  min={0}
                  value={cplOptimistic}
                  onChange={(e) => setCplOptimistic(e.target.value)}
                />
              </label>
            </>
          ) : null}
        </div>

        <section className="adcalc-results" aria-live="polite">
          <h4 className="rcalc-results-title">{labels.assumptionsTitle}</h4>
          {result ? (
            <>
              <dl className="rcalc-metrics adcalc-metrics--stack">
                <div className="rcalc-metric rcalc-metric--highlight">
                  <dt>{labels.monthly}</dt>
                  <dd>{formatCalculatorMoney(result.monthlyBudget, numberLocale)}</dd>
                </div>
                <div className="rcalc-metric">
                  <dt>{labels.daily}</dt>
                  <dd>{formatCalculatorMoney(result.dailyBudget, numberLocale)}</dd>
                </div>
                <div className="rcalc-metric">
                  <dt>{labels.leadsRequired}</dt>
                  <dd>{Math.ceil(result.leadsRequired)}</dd>
                </div>
                {result.customersEstimated != null ? (
                  <div className="rcalc-metric">
                    <dt>{labels.customersEst}</dt>
                    <dd>{result.customersEstimated.toFixed(1)}</dd>
                  </div>
                ) : null}
              </dl>
              {scenarios && scenarios.length > 0 ? (
                <ul className="adcalc-scenario-list">
                  {scenarios.map((row) => (
                    <li key={row.labelKey} className="adcalc-scenario-item">
                      <span className="adcalc-scenario-name">{scenarioLabel(row.labelKey)}</span>
                      <span className="adcalc-scenario-budget">
                        {formatCalculatorMoney(row.monthlyBudget, numberLocale)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="adcalc-media-note">{labels.mediaOnlyNote}</p>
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