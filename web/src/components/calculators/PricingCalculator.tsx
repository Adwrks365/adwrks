"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { getPricingCalculatorData } from "@/lib/calculators/get-pricing-calculator-data";
import type { PricingService } from "@/lib/calculators/pricing-calculator-data";
import { PricingCalculatorIcon } from "@/components/calculators/PricingCalculatorIcons";

type ServiceCardProps = {
  service: PricingService;
  isSelected: boolean;
  onToggle: () => void;
  popularLabel: string;
  fromPrefix: string;
};

function ServiceCard({ service, isSelected, onToggle, popularLabel, fromPrefix }: ServiceCardProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isSelected}
      className={`pcalc-card${isSelected ? " is-selected" : ""}`}
    >
      {service.popular ? <span className="pcalc-popular">{popularLabel}</span> : null}

      <span className={`pcalc-checkbox${isSelected ? " is-checked" : ""}`} aria-hidden="true">
        {isSelected ? <PricingCalculatorIcon name="check" className="pcalc-checkbox-icon" /> : null}
      </span>

      <span className="pcalc-card-body">
        <span className="pcalc-icon-wrap" style={{ backgroundColor: `${service.color}20` }}>
          <PricingCalculatorIcon
            name={service.icon}
            className="pcalc-service-icon"
            style={{ color: service.color }}
          />
        </span>

        <span className="pcalc-card-copy">
          <span className="pcalc-card-title">{service.name}</span>
          <span className="pcalc-card-desc">{service.description}</span>
          <span className="pcalc-card-price">
            {fromPrefix}
            {service.priceLabel}
          </span>
        </span>
      </span>
    </button>
  );
}

type WebsiteScopeFlag = {
  id: string;
  label: string;
  note: string;
};

const WEBSITE_SCOPE_FLAGS_HE: WebsiteScopeFlag[] = [
  {
    id: "store",
    label: "חנות אונליין / מכירות",
    note: "חנות אונליין — הצעת מחיר לפי היקף (לא כלול באומדן המספרי).",
  },
  {
    id: "extra-pages",
    label: "מעל 5 עמודים",
    note: "מעל 5 עמודים — יתווסף בהצעת מחיר מותאמת.",
  },
  {
    id: "languages",
    label: "שפות נוספות",
    note: "ריבוי שפות — יתווסף בהצעת מחיר מותאמת.",
  },
  {
    id: "integrations",
    label: "אינטגרציות / פונקציונליות מיוחדת",
    note: "אינטגרציות ופיתוח מותאם — לא כלול במחירי ההתחלה.",
  },
];

const WEBSITE_SCOPE_FLAGS_EN: WebsiteScopeFlag[] = [
  {
    id: "store",
    label: "E-commerce / online store",
    note: "Online store — quoted by scope (not included in numeric estimate).",
  },
  {
    id: "extra-pages",
    label: "More than 5 pages",
    note: "Beyond 5 pages — added in a tailored quote.",
  },
  {
    id: "languages",
    label: "Additional languages",
    note: "Multiple languages — added in a tailored quote.",
  },
  {
    id: "integrations",
    label: "Integrations / custom functionality",
    note: "Integrations and custom dev — not in starter prices.",
  },
];

type PricingCalculatorProps = {
  locale?: Locale;
  /** Tool hub page: websites & landing packages only. */
  websiteOnly?: boolean;
  embedded?: boolean;
  splitLayout?: boolean;
};

/** Interactive pricing calculator — monthly + one-time service selection. */
export function PricingCalculator({
  locale = "he",
  websiteOnly = false,
  embedded = false,
  splitLayout = false,
}: PricingCalculatorProps) {
  const data = getPricingCalculatorData(locale);
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());
  const [scopeFlags, setScopeFlags] = useState<Set<string>>(new Set());
  const scopeOptions = locale === "en" ? WEBSITE_SCOPE_FLAGS_EN : WEBSITE_SCOPE_FLAGS_HE;

  const toggleService = (id: string) => {
    setSelectedServices((prev) => {
      const service = data.allServices.find((s) => s.id === id);
      if (websiteOnly && service?.priceType === "oneTime") {
        if (prev.has(id)) return new Set();
        return new Set([id]);
      }
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleScope = (id: string) => {
    setScopeFlags((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const { monthlyTotal, oneTimeTotal } = useMemo(() => {
    const selectedList = data.allServices.filter((service) => selectedServices.has(service.id));
    return {
      monthlyTotal: selectedList
        .filter((service) => service.priceType === "monthly")
        .reduce((sum, service) => sum + service.price, 0),
      oneTimeTotal: selectedList
        .filter((service) => service.priceType === "oneTime")
        .reduce((sum, service) => sum + service.price, 0),
    };
  }, [data.allServices, selectedServices]);

  const { labels } = data;
  const scopeNotes = scopeOptions.filter((f) => scopeFlags.has(f.id)).map((f) => f.note);
  const estimateNote =
    locale === "en"
      ? "Starting-price estimate only — not a binding quote. Final scope is confirmed in writing."
      : "אומדן עלות לפי מחירי התחלה — לא הצעת מחיר מחייבת. ההיקף הסופי יאושר בכתב.";
  const useSplit = splitLayout || (websiteOnly && embedded);

  return (
    <div
      className={`pricing-calculator-root${embedded ? " pricing-calculator-root--embedded" : ""}${websiteOnly ? " pricing-calculator-root--website-only" : ""}`}
      dir={data.dir}
    >
      <div className={`pcalc-shell${useSplit ? " pcalc-shell--split" : ""}`}>
        <div className="pcalc-main">
        {!websiteOnly ? (
        <section className="pcalc-section">
          <div className="pcalc-section-head">
            <span className="pcalc-section-icon pcalc-section-icon--cyan">
              <PricingCalculatorIcon name="clock" className="pcalc-section-icon-svg" />
            </span>
            <h2 className="pcalc-section-title">{labels.monthlySection}</h2>
          </div>
          <div className="pcalc-grid pcalc-grid--monthly">
            {data.monthlyServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                isSelected={selectedServices.has(service.id)}
                onToggle={() => toggleService(service.id)}
                popularLabel={labels.popular}
                fromPrefix={labels.fromPrefix}
              />
            ))}
          </div>
        </section>
        ) : null}

        <section className="pcalc-section">
          <div className="pcalc-section-head">
            <span className="pcalc-section-icon pcalc-section-icon--purple">
              <PricingCalculatorIcon name="zap" className="pcalc-section-icon-svg" />
            </span>
            <h2 className="pcalc-section-title">{labels.onetimeSection}</h2>
          </div>
          <div className="pcalc-grid pcalc-grid--onetime">
            {data.onetimeServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                isSelected={selectedServices.has(service.id)}
                onToggle={() => toggleService(service.id)}
                popularLabel={labels.popular}
                fromPrefix={labels.fromPrefix}
              />
            ))}
          </div>
        </section>

        {websiteOnly ? (
          <section className="pcalc-section pcalc-section--scope">
            <p className="pcalc-scope-title">
              {locale === "en" ? "Scope (quote items — not added to total)" : "היקף נוסף (לא נכלל בסכום)"}
            </p>
            <ul className="pcalc-scope-list">
              {scopeOptions.map((flag) => (
                <li key={flag.id}>
                  <label className="pcalc-scope-item">
                    <input
                      type="checkbox"
                      checked={scopeFlags.has(flag.id)}
                      onChange={() => toggleScope(flag.id)}
                    />
                    <span>{flag.label}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        </div>

        <section className="pcalc-results">
          <div className="pcalc-results-inner">
            <h3 className="pcalc-results-title">{labels.resultsTitle}</h3>

            {selectedServices.size === 0 ? (
              <p className="pcalc-results-empty">{labels.resultsEmpty}</p>
            ) : (
              <div className="pcalc-results-totals">
                {monthlyTotal > 0 ? (
                  <p className="pcalc-total-line">
                    <span className="pcalc-total-label">{labels.monthlyTotal}</span>{" "}
                    <span className="pcalc-total-value pcalc-total-value--monthly">
                      ₪{monthlyTotal.toLocaleString(data.numberLocale)}
                    </span>
                    <span className="pcalc-total-suffix">{labels.monthlySuffix}</span>
                  </p>
                ) : null}
                {oneTimeTotal > 0 ? (
                  <p className="pcalc-total-line">
                    <span className="pcalc-total-label">{labels.onetimeTotal}</span>{" "}
                    <span className="pcalc-total-value pcalc-total-value--onetime">
                      ₪{oneTimeTotal.toLocaleString(data.numberLocale)}
                    </span>
                  </p>
                ) : null}
              </div>
            )}

            {scopeNotes.length > 0 ? (
              <ul className="pcalc-scope-notes">
                {scopeNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            ) : null}

            {websiteOnly ? <p className="pcalc-estimate-note">{estimateNote}</p> : null}

            <div className="pcalc-actions">
              <a
                href={data.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pcalc-btn pcalc-btn--whatsapp"
              >
                <PricingCalculatorIcon name="message" className="pcalc-btn-icon" />
                <span>{labels.whatsapp}</span>
              </a>
              <a
                href={websiteOnly ? (locale === "en" ? "/en/website-building/" : "/website-building/") : data.contactPath}
                className="pcalc-btn pcalc-btn--contact"
              >
                <PricingCalculatorIcon name="phone" className="pcalc-btn-icon" />
                <span>
                  {websiteOnly
                    ? locale === "en"
                      ? "Tailored website quote"
                      : "הצעת מחיר לבניית אתר"
                    : labels.contact}
                </span>
              </a>
            </div>
          </div>
        </section>

        <p className="pcalc-disclaimer">{labels.disclaimer}</p>
      </div>
    </div>
  );
}
