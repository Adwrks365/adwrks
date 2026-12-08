"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { PricingCalculatorIcon } from "@/components/calculators/PricingCalculatorIcons";
import { getPricingCalculatorData } from "@/lib/calculators/get-pricing-calculator-data";
import { formatCalculatorMoney } from "@/lib/calculators/calculator-format";
import { ProCalculatorShell } from "./ProCalculatorShell";
import { ProNote, ProResultsEmpty, ProResultsHeading } from "./ProCalculatorUi";

type ScopeFlag = { id: string; label: string; note: string };

const SCOPE_HE: ScopeFlag[] = [
  { id: "store", label: "חנות אונליין / מכירות", note: "חנות אונליין — הצעת מחיר לפי היקף." },
  { id: "extra-pages", label: "מעל 5 עמודים", note: "תוספת עמודים — בהצעת מחיר מותאמת." },
  { id: "languages", label: "שפות נוספות", note: "ריבוי שפות — בהצעת מחיר מותאמת." },
  {
    id: "integrations",
    label: "אינטגרציות / פונקציונליות מיוחדת",
    note: "אינטגרציות ופיתוח מותאם — לא כלול במחיר ההתחלה.",
  },
];

const SCOPE_EN: ScopeFlag[] = [
  { id: "store", label: "E-commerce / online store", note: "Online store — quoted by scope." },
  { id: "extra-pages", label: "More than 5 pages", note: "Extra pages — in a tailored quote." },
  { id: "languages", label: "Additional languages", note: "Multiple languages — in a tailored quote." },
  { id: "integrations", label: "Integrations / custom features", note: "Integrations & custom dev — not in starter price." },
];

type Props = { locale?: Locale };

export function WebsiteCostProCalculator({ locale = "he" }: Props) {
  const data = getPricingCalculatorData(locale);
  const scopeOptions = locale === "en" ? SCOPE_EN : SCOPE_HE;
  const numberLocale = locale === "en" ? "en-US" : "he-IL";

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scopeFlags, setScopeFlags] = useState<Set<string>>(new Set());

  const selected = useMemo(
    () => data.onetimeServices.find((s) => s.id === selectedId) ?? null,
    [data.onetimeServices, selectedId],
  );

  const scopeNotes = scopeOptions.filter((f) => scopeFlags.has(f.id));

  const copy = locale === "en"
    ? {
        typesTitle: "Choose your site type",
        scopeTitle: "Special requirements (quoted separately)",
        resultsTitle: "Cost estimate",
        resultsSub: "Starting price before VAT — not a binding quote.",
        empty: "Select a site type to see your starting estimate.",
        vat: "Prices exclude VAT.",
        estimate: "This is an initial estimate. Final scope is confirmed in a written quote.",
        quoteLabel: "Get a tailored website quote",
        whatsapp: "Chat on WhatsApp",
        selectedLabel: "Selected package",
        extrasLabel: "Items for a tailored quote",
      }
    : {
        typesTitle: "בחרו סוג אתר",
        scopeTitle: "דרישות מיוחדות (מחיר בהצעה נפרדת)",
        resultsTitle: "אומדן עלות",
        resultsSub: "מחיר התחלה לפני מע״מ — לא הצעת מחיר מחייבת.",
        empty: "בחרו סוג אתר כדי לראות אומדן התחלתי.",
        vat: "המחירים לפני מע״מ.",
        estimate: "זהו אומדן ראשוני. ההיקף הסופי יאושר בהצעת מחיר בכתב.",
        quoteLabel: "לקבלת הצעת מחיר לבניית אתר",
        whatsapp: "שלחו בוואטסאפ",
        selectedLabel: "חבילה שנבחרה",
        extrasLabel: "פריטים להצעת מחיר מותאמת",
      };

  const websiteHref = locale === "en" ? "/en/website-building/" : "/website-building/";

  const siteTypes = (
    <div className="pro-calc-site-types" role="radiogroup" aria-label={copy.typesTitle}>
      {data.onetimeServices.map((service) => {
        const isSelected = selectedId === service.id;
        return (
          <button
            key={service.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            className={`pro-calc-site-card${isSelected ? " is-selected" : ""}`}
            onClick={() => setSelectedId(isSelected ? null : service.id)}
          >
            {service.popular ? <span className="pro-calc-site-card-badge">{data.labels.popular}</span> : null}
            <span className="pro-calc-site-card-icon" style={{ backgroundColor: `${service.color}18` }}>
              <PricingCalculatorIcon name={service.icon} style={{ color: service.color }} />
            </span>
            <span className="pro-calc-site-card-title">{service.name}</span>
            <span className="pro-calc-site-card-desc">{service.description}</span>
            <span className="pro-calc-site-card-price">
              {data.labels.fromPrefix}
              {service.priceLabel}
            </span>
            <span className="pro-calc-site-card-check" aria-hidden="true">
              ✓
            </span>
          </button>
        );
      })}
    </div>
  );

  const form = (
    <div className="pro-calc-scope-block">
      <h3 className="pro-calc-scope-title">{copy.scopeTitle}</h3>
      <ul className="pro-calc-scope-list">
        {scopeOptions.map((flag) => (
          <li key={flag.id}>
            <label className="pro-calc-scope-item">
              <input
                type="checkbox"
                checked={scopeFlags.has(flag.id)}
                onChange={() => {
                  setScopeFlags((prev) => {
                    const next = new Set(prev);
                    if (next.has(flag.id)) next.delete(flag.id);
                    else next.add(flag.id);
                    return next;
                  });
                }}
              />
              <span>{flag.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );

  const results = (
    <>
      <ProResultsHeading title={copy.resultsTitle} subtitle={copy.resultsSub} />
      {selected ? (
        <>
          <div className="pro-calc-kpi-hero">
            <span className="pro-calc-kpi-hero-label">{copy.selectedLabel}</span>
            <span className="pro-calc-kpi-hero-value">{formatCalculatorMoney(selected.price, numberLocale)}</span>
          </div>
          <ul className="pro-calc-summary-list">
            <li>
              <strong>{selected.name}</strong> — {selected.description}
            </li>
            <li>{copy.vat}</li>
            {scopeNotes.length > 0 ? (
              <li>
                <strong>{copy.extrasLabel}:</strong>
                <ul>
                  {scopeNotes.map((n) => (
                    <li key={n.id}>{n.note}</li>
                  ))}
                </ul>
              </li>
            ) : null}
          </ul>
          <ProNote>{copy.estimate}</ProNote>
          <div className="pro-calc-actions">
            <a href={websiteHref} className="pro-calc-btn pro-calc-btn--primary">
              {copy.quoteLabel}
            </a>
            <a
              href={data.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pro-calc-btn pro-calc-btn--whatsapp"
            >
              {copy.whatsapp}
            </a>
          </div>
        </>
      ) : (
        <ProResultsEmpty message={copy.empty} />
      )}
    </>
  );

  return (
    <ProCalculatorShell
      locale={locale}
      beforeForm={
        <>
          <h3 className="pro-calc-scope-title">{copy.typesTitle}</h3>
          {siteTypes}
        </>
      }
      form={form}
      results={results}
    />
  );
}