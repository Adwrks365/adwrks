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
import { ProCalculatorShell } from "@/components/calculators/pro/ProCalculatorShell";
import {
  ProCompareBars,
  ProField,
  ProKpiGrid,
  ProKpiHero,
  ProNote,
  ProNumberInput,
  ProResultsEmpty,
  ProResultsHeading,
} from "@/components/calculators/pro/ProCalculatorUi";

type Props = { locale?: Locale };

export function RoasCalculator({ locale = "he" }: Props) {
  const labels = getRoasCalculatorLabels(locale);
  const numberLocale = locale === "en" ? "en-US" : "he-IL";
  const roiHref = locale === "en" ? TOOL_ROI_EN_PATH : TOOL_ROI_HE_PATH;

  const [adSpend, setAdSpend] = useState("1000");
  const [revenue, setRevenue] = useState("4000");
  const [targetRoas, setTargetRoas] = useState("");

  const spendNum = parseCalculatorNumber(adSpend);
  const revenueNum = parseCalculatorNumber(revenue);

  const result = useMemo(() => {
    const targetRaw = parseCalculatorNumber(targetRoas);
    return calculateRoas(spendNum, revenueNum, targetRoas.trim() ? targetRaw : null);
  }, [spendNum, revenueNum, targetRoas]);

  const form = (
    <>
      <ProField label={labels.adSpend} hint={labels.adSpendHint}>
        <ProNumberInput value={adSpend} onChange={setAdSpend} min={0} />
      </ProField>
      <ProField label={labels.revenue} hint={labels.revenueHint}>
        <ProNumberInput value={revenue} onChange={setRevenue} min={0} />
      </ProField>
      <ProField label={labels.targetRoas} hint={labels.targetRoasHint} optional={labels.targetOptional}>
        <ProNumberInput value={targetRoas} onChange={setTargetRoas} min={0} step={0.1} />
      </ProField>
    </>
  );

  const results = (
    <>
      <ProResultsHeading title={labels.resultsTitle} />
      {result ? (
        <>
          <ProKpiHero
            label={labels.multiplier}
            value={`${formatCalculatorDecimal(result.multiplier, 2)}× · ${Math.round(result.percent)}%`}
          />
          <ProKpiGrid
            items={[
              { label: labels.adSpend, value: formatCalculatorMoney(spendNum, numberLocale) },
              { label: labels.revenue, value: formatCalculatorMoney(revenueNum, numberLocale) },
              ...(result.targetRevenue != null
                ? [{ label: labels.targetRevenueLabel, value: formatCalculatorMoney(result.targetRevenue, numberLocale) }]
                : []),
            ]}
          />
          <ProCompareBars
            rows={[
              { label: locale === "en" ? "Spend" : "הוצאה", value: spendNum, tone: "spend" },
              { label: locale === "en" ? "Revenue" : "הכנסה", value: revenueNum, tone: "revenue" },
            ]}
          />
          <ProNote>
            {labels.meaningBody}{" "}
            <Link href={roiHref} prefetch={false}>
              {labels.roiLink}
            </Link>
          </ProNote>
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