"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { calculateCpl } from "@/lib/calculators/ad-metrics";
import { getCplCalculatorLabels } from "@/lib/calculators/ad-metrics-labels";
import { formatCalculatorMoney, parseCalculatorNumber } from "@/lib/calculators/calculator-format";
import { ProCalculatorShell } from "@/components/calculators/pro/ProCalculatorShell";
import {
  ProField,
  ProKpiGrid,
  ProKpiHero,
  ProNote,
  ProNumberInput,
  ProResultsEmpty,
  ProResultsHeading,
} from "@/components/calculators/pro/ProCalculatorUi";

type Props = { locale?: Locale };

export function CplCalculator({ locale = "he" }: Props) {
  const labels = getCplCalculatorLabels(locale);
  const numberLocale = locale === "en" ? "en-US" : "he-IL";

  const [adSpend, setAdSpend] = useState("");
  const [leads, setLeads] = useState("");
  const [closeRate, setCloseRate] = useState("");
  const [avgRevenue, setAvgRevenue] = useState("");

  const result = useMemo(() => {
    const close = closeRate.trim() ? parseCalculatorNumber(closeRate) : null;
    const avg = avgRevenue.trim() ? parseCalculatorNumber(avgRevenue) : null;
    return calculateCpl(parseCalculatorNumber(adSpend), parseCalculatorNumber(leads), close, avg);
  }, [adSpend, leads, closeRate, avgRevenue]);

  const form = (
    <>
      <ProField label={labels.adSpend}>
        <ProNumberInput value={adSpend} onChange={setAdSpend} min={0} placeholder="5000" />
      </ProField>
      <ProField label={labels.leads}>
        <ProNumberInput value={leads} onChange={setLeads} min={0} placeholder="100" />
      </ProField>
      <ProField label={labels.closeRate} optional={labels.closeOptional}>
        <ProNumberInput value={closeRate} onChange={setCloseRate} min={0} max={100} placeholder="10" />
      </ProField>
      <ProField label={labels.avgRevenue} optional={labels.avgOptional}>
        <ProNumberInput value={avgRevenue} onChange={setAvgRevenue} min={0} placeholder="2500" />
      </ProField>
    </>
  );

  const secondary: { label: string; value: string }[] = [];
  if (result?.customers != null) {
    secondary.push({ label: labels.customers, value: result.customers.toFixed(1) });
  }
  if (result?.cac != null) {
    secondary.push({ label: labels.cac, value: formatCalculatorMoney(result.cac, numberLocale) });
  }
  if (result?.estimatedRevenue != null) {
    secondary.push({
      label: labels.estimatedRevenue,
      value: formatCalculatorMoney(result.estimatedRevenue, numberLocale),
    });
  }

  const results = (
    <>
      <ProResultsHeading title={labels.resultsTitle} />
      {result ? (
        <>
          <ProKpiHero label={labels.cpl} value={formatCalculatorMoney(result.cpl, numberLocale)} />
          {secondary.length > 0 ? <ProKpiGrid items={secondary} /> : null}
          <ProNote>{labels.termsBody}</ProNote>
        </>
      ) : (
        <ProResultsEmpty message={labels.empty} />
      )}
    </>
  );

  return (
    <ProCalculatorShell
      locale={locale}
      form={form}
      results={results}
      footer={<p className="pro-calc-disclaimer">{labels.disclaimer}</p>}
    />
  );
}