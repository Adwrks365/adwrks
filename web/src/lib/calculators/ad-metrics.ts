/** Client-side ad metrics — no API calls. */

export type RoasResult = {
  multiplier: number;
  percent: number;
  targetRevenue: number | null;
};

export function calculateRoas(
  adSpend: number,
  revenue: number,
  targetMultiplier?: number | null,
): RoasResult | null {
  if (!Number.isFinite(adSpend) || !Number.isFinite(revenue)) return null;
  if (adSpend <= 0 || revenue < 0) return null;

  const multiplier = revenue / adSpend;
  const percent = multiplier * 100;
  let targetRevenue: number | null = null;
  if (targetMultiplier != null && Number.isFinite(targetMultiplier) && targetMultiplier > 0) {
    targetRevenue = adSpend * targetMultiplier;
  }

  return { multiplier, percent, targetRevenue };
}

export type CplResult = {
  cpl: number;
  customers: number | null;
  cac: number | null;
  estimatedRevenue: number | null;
};

export function calculateCpl(
  adSpend: number,
  leads: number,
  closeRatePercent?: number | null,
  avgRevenuePerCustomer?: number | null,
): CplResult | null {
  if (!Number.isFinite(adSpend) || !Number.isFinite(leads)) return null;
  if (adSpend <= 0 || leads <= 0) return null;

  const cpl = adSpend / leads;
  let customers: number | null = null;
  let cac: number | null = null;
  let estimatedRevenue: number | null = null;

  if (
    closeRatePercent != null &&
    Number.isFinite(closeRatePercent) &&
    closeRatePercent > 0 &&
    closeRatePercent <= 100
  ) {
    customers = leads * (closeRatePercent / 100);
    if (customers > 0) {
      cac = adSpend / customers;
      if (
        avgRevenuePerCustomer != null &&
        Number.isFinite(avgRevenuePerCustomer) &&
        avgRevenuePerCustomer > 0
      ) {
        estimatedRevenue = customers * avgRevenuePerCustomer;
      }
    }
  }

  return { cpl, customers, cac, estimatedRevenue };
}

export type AdBudgetLeadsInput = {
  mode: "leads";
  targetLeads: number;
  estimatedCpl: number;
  closeRatePercent?: number | null;
};

export type AdBudgetCustomersInput = {
  mode: "customers";
  targetCustomers: number;
  closeRatePercent: number;
  estimatedCpl: number;
};

export type AdBudgetInput = AdBudgetLeadsInput | AdBudgetCustomersInput;

export type AdBudgetScenario = {
  labelKey: "conservative" | "base" | "optimistic";
  estimatedCpl: number;
  monthlyBudget: number;
  dailyBudget: number;
  leadsRequired: number;
  customersEstimated: number | null;
};

export type AdBudgetResult = {
  leadsRequired: number;
  customersEstimated: number | null;
  monthlyBudget: number;
  dailyBudget: number;
  assumptions: string[];
};

const DAYS_PER_MONTH = 30;

function budgetFromLeadsAndCpl(leads: number, cpl: number): { monthly: number; daily: number } {
  const monthly = leads * cpl;
  return { monthly, daily: monthly / DAYS_PER_MONTH };
}

export function calculateAdBudget(input: AdBudgetInput): AdBudgetResult | null {
  if (input.mode === "leads") {
    const { targetLeads, estimatedCpl, closeRatePercent } = input;
    if (!Number.isFinite(targetLeads) || !Number.isFinite(estimatedCpl)) return null;
    if (targetLeads <= 0 || estimatedCpl <= 0) return null;

    const { monthly, daily } = budgetFromLeadsAndCpl(targetLeads, estimatedCpl);
    let customersEstimated: number | null = null;
    if (
      closeRatePercent != null &&
      Number.isFinite(closeRatePercent) &&
      closeRatePercent > 0 &&
      closeRatePercent <= 100
    ) {
      customersEstimated = targetLeads * (closeRatePercent / 100);
    }

    return {
      leadsRequired: targetLeads,
      customersEstimated,
      monthlyBudget: monthly,
      dailyBudget: daily,
      assumptions: [],
    };
  }

  const { targetCustomers, closeRatePercent, estimatedCpl } = input;
  if (
    !Number.isFinite(targetCustomers) ||
    !Number.isFinite(closeRatePercent) ||
    !Number.isFinite(estimatedCpl)
  ) {
    return null;
  }
  if (targetCustomers <= 0 || estimatedCpl <= 0 || closeRatePercent <= 0 || closeRatePercent > 100) {
    return null;
  }

  const leadsRequired = targetCustomers / (closeRatePercent / 100);
  const { monthly, daily } = budgetFromLeadsAndCpl(leadsRequired, estimatedCpl);

  return {
    leadsRequired,
    customersEstimated: targetCustomers,
    monthlyBudget: monthly,
    dailyBudget: daily,
    assumptions: [],
  };
}

export function calculateAdBudgetScenarios(
  input: Omit<AdBudgetLeadsInput, "estimatedCpl"> & {
    cplConservative: number;
    cplBase: number;
    cplOptimistic: number;
  },
): AdBudgetScenario[] | null {
  const { targetLeads, cplConservative, cplBase, cplOptimistic, closeRatePercent } = input;
  if (targetLeads <= 0) return null;

  const rows: { key: AdBudgetScenario["labelKey"]; cpl: number }[] = [
    { key: "conservative", cpl: cplConservative },
    { key: "base", cpl: cplBase },
    { key: "optimistic", cpl: cplOptimistic },
  ];

  const scenarios: AdBudgetScenario[] = [];
  for (const { key, cpl } of rows) {
    if (!Number.isFinite(cpl) || cpl <= 0) continue;
    const { monthly, daily } = budgetFromLeadsAndCpl(targetLeads, cpl);
    let customersEstimated: number | null = null;
    if (
      closeRatePercent != null &&
      Number.isFinite(closeRatePercent) &&
      closeRatePercent > 0 &&
      closeRatePercent <= 100
    ) {
      customersEstimated = targetLeads * (closeRatePercent / 100);
    }
    scenarios.push({
      labelKey: key,
      estimatedCpl: cpl,
      monthlyBudget: monthly,
      dailyBudget: daily,
      leadsRequired: targetLeads,
      customersEstimated,
    });
  }

  return scenarios.length > 0 ? scenarios : null;
}