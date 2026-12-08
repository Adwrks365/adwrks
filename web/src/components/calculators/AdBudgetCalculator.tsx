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
import { ProCalculatorShell } from "@/components/calculators/pro/ProCalculatorShell";
import {
  ProField,
  ProKpiGrid,
  ProKpiHero,
  ProModeToggle,
  ProNote,
  ProNumberInput,
  ProResultsEmpty,
  ProResultsHeading,
} from "@/components/calculators/pro/ProCalculatorUi";

type Props = { locale?: Locale };

export function AdBudgetCalculator({ locale = "he" }: Props) {
  const labels = getAdBudgetCalculatorLabels(locale);
  const numberLocale = locale === "en" ? "en-US" : "he-IL";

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

  const form = (
    <>
      <ProModeToggle
        ariaLabel={labels.modeLeads}
        value={mode}
        onChange={(id) => setMode(id as "leads" | "customers")}
        options={[
          { id: "leads", label: labels.modeLeads },
          { id: "customers", label: labels.modeCustomers },
        ]}
      />
      {mode === "leads" ? (
        <ProField label={labels.targetLeads}>
          <ProNumberInput value={targetLeads} onChange={setTargetLeads} min={0} />
        </ProField>
      ) : (
        <>
          <ProField label={labels.targetCustomers}>
            <ProNumberInput value={targetCustomers} onChange={setTargetCustomers} min={0} />
          </ProField>
          <ProField label={labels.closeRate}>
            <ProNumberInput value={closeRate} onChange={setCloseRate} min={0} max={100} />
          </ProField>
        </>
      )}
      <ProField label={labels.cplBase}>
        <ProNumberInput value={cplBase} onChange={setCplBase} min={0} />
      </ProField>
      {mode === "leads" ? (
        <>
          <ProField label={labels.closeRate}>
            <ProNumberInput value={closeRate} onChange={setCloseRate} min={0} max={100} />
          </ProField>
          <p className="pro-calc-scope-title">{labels.scenariosTitle}</p>
          <ProField label={labels.cplConservative}>
            <ProNumberInput value={cplConservative} onChange={setCplConservative} min={0} />
          </ProField>
          <ProField label={labels.cplOptimistic}>
            <ProNumberInput value={cplOptimistic} onChange={setCplOptimistic} min={0} />
          </ProField>
        </>
      ) : null}
    </>
  );

  const results = (
    <>
      <ProResultsHeading title={labels.assumptionsTitle} subtitle={labels.mediaOnlyNote} />
      {result ? (
        <>
          <ProKpiHero label={labels.monthly} value={formatCalculatorMoney(result.monthlyBudget, numberLocale)} />
          <ProKpiGrid
            items={[
              { label: labels.daily, value: formatCalculatorMoney(result.dailyBudget, numberLocale) },
              { label: labels.leadsRequired, value: String(Math.ceil(result.leadsRequired)) },
              ...(result.customersEstimated != null
                ? [{ label: labels.customersEst, value: result.customersEstimated.toFixed(1) }]
                : []),
            ]}
          />
          {scenarios && scenarios.length > 0 ? (
            <div className="pro-calc-scenario-grid">
              {scenarios.map((row) => (
                <div key={row.labelKey} className="pro-calc-scenario-card">
                  <span className="pro-calc-scenario-card-name">{scenarioLabel(row.labelKey)}</span>
                  <span className="pro-calc-scenario-card-value">
                    {formatCalculatorMoney(row.monthlyBudget, numberLocale)}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
          <ProNote>{labels.disclaimer}</ProNote>
        </>
      ) : (
        <ProResultsEmpty message={labels.empty} />
      )}
    </>
  );

  return (
    <ProCalculatorShell locale={locale} form={form} results={results} />
  );
}