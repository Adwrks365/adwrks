"use client";

import { servicesForDisplay } from "@/lib/business-visibility/service-phrases";
import { FormEvent, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { scrollToVisibilityConfirm } from "@/lib/site-check/visibility-scroll";
import type { SiteCheckCopy } from "@/lib/pages/site-check/copy";
import type { BusinessModel, BusinessProfile } from "@/lib/business-visibility/types";
import type { SiteCheckReport } from "@/lib/site-check/types";
import { assertDiscoveryPhrasesValid } from "@/lib/business-visibility/discovery-phrase-validation";
import { isGenericBusinessName } from "@/lib/business-visibility/business-name-quality";
import {
  defaultPickerValue,
  matchIsraelSearchCity,
  pickerOptions,
  searchLocationDisplayLabel,
  selectionFromPickerValue,
  type SearchLocationSelection,
} from "@/lib/search-visibility/provider-search-location";

export type VisibilityRunInput = {
  googleQueries: string[];
  searchLocation: SearchLocationSelection;
  profilePatch: {
    businessName: string | null;
    businessModel: BusinessModel;
    offerings: string[];
    serviceAreas: string[];
    targetMarket: BusinessProfile["targetMarket"];
  };
  market?: { countryCode: string; countryLabel: string };
};

type Props = {
  locale: "he" | "en";
  copy: SiteCheckCopy;
  siteReport: SiteCheckReport;
  profile: BusinessProfile;
  onRun: (input: VisibilityRunInput) => void;
  disabled?: boolean;
  quotaError?: string;
  onRequestManualCheck?: () => void;
  confirmDraft?: VisibilityRunInput | null;
  externalPhraseError?: string;
};

function businessTypeLabel(model: BusinessProfile["businessModel"], locale: "he" | "en"): string {
  const map: Record<BusinessProfile["businessModel"], { he: string; en: string }> = {
    local: { he: "עסק מקומי", en: "Local business" },
    store: { he: "חנות / מסחר", en: "Store / ecommerce" },
    saas: { he: "SaaS / תוכנה", en: "SaaS / software" },
    services: { he: "שירותים", en: "Services" },
    mixed: { he: "מעורב", en: "Mixed" },
  };
  return locale === "en" ? map[model].en : map[model].he;
}

export function VisibilityPhraseConfirm({
  locale,
  copy,
  siteReport,
  profile,
  onRun,
  disabled,
  quotaError,
  onRequestManualCheck,
  confirmDraft,
  externalPhraseError,
}: Props) {
  const seeds = siteReport.suggestedSearchPhrases;
  const [businessName, setBusinessName] = useState(profile.businessName ?? "");
  const [businessModel, setBusinessModel] = useState<BusinessModel>(profile.businessModel);
  const [offeringLine, setOfferingLine] = useState(servicesForDisplay(profile.offerings).join(", "));
  const [areaLine, setAreaLine] = useState(profile.serviceAreas.join(", "));
  const [marketLabel, setMarketLabel] = useState(profile.targetMarket.label);
  const [marketCode, setMarketCode] = useState(profile.targetMarket.countryCode);
  const [phrases, setPhrases] = useState(["", "", ""]);
  const [phraseBrandError, setPhraseBrandError] = useState("");
  const [searchPick, setSearchPick] = useState("country");
  const [customSettlement, setCustomSettlement] = useState("");

  const ilPicker = useMemo(() => pickerOptions(locale), [locale]);
  const showIlSearchPicker = marketCode.toUpperCase() === "IL";

  useEffect(() => {
    if (externalPhraseError) setPhraseBrandError(externalPhraseError);
  }, [externalPhraseError]);

  useEffect(() => {
    if (confirmDraft) {
      const patch = confirmDraft.profilePatch;
      setBusinessName(patch.businessName ?? "");
      setBusinessModel(patch.businessModel);
      setOfferingLine(servicesForDisplay(patch.offerings).join(", "));
      setAreaLine(patch.serviceAreas.join(", "));
      setMarketLabel(patch.targetMarket.label);
      setMarketCode(patch.targetMarket.countryCode);
      const q = confirmDraft.googleQueries;
      setPhrases([q[0] ?? "", q[1] ?? "", q[2] ?? ""]);
      if (confirmDraft.searchLocation.granularity === "city") {
        setSearchPick(`city:${confirmDraft.searchLocation.locationCode}`);
      } else {
        setSearchPick("country");
      }
      setCustomSettlement("");
      return;
    }
    setBusinessName(profile.businessName ?? "");
    setBusinessModel(profile.businessModel);
    setOfferingLine(servicesForDisplay(profile.offerings).join(", "));
    const areaDisplay = [...profile.serviceAreas];
    for (const r of profile.audienceRegions ?? []) {
      if (!areaDisplay.includes(r)) areaDisplay.push(r);
    }
    setAreaLine(areaDisplay.join(", "));
    setMarketLabel(profile.targetMarket.label);
    setMarketCode(profile.targetMarket.countryCode);
    setPhrases([seeds[0]?.text ?? "", seeds[1]?.text ?? "", seeds[2]?.text ?? ""]);
    const areas = profile.serviceAreas;
    setSearchPick(defaultPickerValue(areas, profile.targetMarket.countryCode, profile.physicalLocation));
    setCustomSettlement("");
  }, [profile, siteReport.inputUrl, seeds, confirmDraft]);

  const activePhrases = useMemo(() => phrases.map((p) => p.trim()).filter(Boolean), [phrases]);
  const genericName = useMemo(
    () => isGenericBusinessName(businessName, activePhrases),
    [businessName, activePhrases],
  );

  const customMatch = useMemo(() => {
    const t = customSettlement.trim();
    if (!t) return null;
    return matchIsraelSearchCity(t);
  }, [customSettlement]);

  const unsupportedCustom = Boolean(customSettlement.trim()) && !customMatch;

  const effectiveSelection = useMemo((): SearchLocationSelection => {
    if (customMatch) {
      const cityLabel = locale === "en" ? customMatch.nameEn : customMatch.nameHe;
      return { granularity: "city", locationCode: customMatch.code, cityLabel };
    }
    return selectionFromPickerValue(searchPick, locale);
  }, [customMatch, searchPick, locale]);

  const searchRecapLabel = useMemo(
    () => searchLocationDisplayLabel(effectiveSelection, marketCode, locale),
    [effectiveSelection, marketCode, locale],
  );

  const phraseMeta = useMemo(
    () =>
      [0, 1, 2].map((index) => {
        const seed = seeds[index] as { text: string; source: string; label?: string } | undefined;
        const label =
          seed?.label ??
          (index === 0
            ? copy.visibilityQueryLabel1
            : index === 1
              ? copy.visibilityQueryLabel2
              : copy.visibilityQueryLabel3);
        return { label, source: seed?.source };
      }),
    [copy, seeds],
  );

  const submitBlocked =
    disabled || unsupportedCustom || Boolean(customSettlement.trim() && !customMatch && showIlSearchPicker);

  useLayoutEffect(() => {
    scrollToVisibilityConfirm();
    const t = window.setTimeout(() => scrollToVisibilityConfirm(), 120);
    return () => window.clearTimeout(t);
  }, []);

  function onPhraseSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitBlocked) return;
    const googleQueries = phrases.map((p) => p.trim()).filter(Boolean).slice(0, 3);
    if (googleQueries.length === 0) return;
    const phraseCheck = assertDiscoveryPhrasesValid(
      googleQueries,
      businessName.trim() || null,
      profile.domain,
      locale,
    );
    if (!phraseCheck.ok) {
      setPhraseBrandError(phraseCheck.message);
      return;
    }
    setPhraseBrandError("");
    const offerings = offeringLine
      .split(/[,،]/)
      .map((o) => o.trim())
      .filter(Boolean);
    const serviceAreas = areaLine
      .split(/[,،]/)
      .map((a) => a.trim())
      .filter(Boolean);
    onRun({
      googleQueries,
      searchLocation: effectiveSelection,
      profilePatch: {
        businessName: businessName.trim() || null,
        businessModel,
        offerings:
          offerings.length && offeringLine !== servicesForDisplay(profile.offerings).join(", ")
            ? offerings
            : profile.offerings,
        serviceAreas: serviceAreas.length ? serviceAreas : profile.serviceAreas,
        targetMarket: {
          ...profile.targetMarket,
          label: marketLabel.trim() || profile.targetMarket.label,
          countryLabel: marketLabel.trim() || profile.targetMarket.countryLabel,
          countryCode: marketCode,
        },
      },
    });
  }

  return (
    <section
      id="site-check-visibility-confirm"
      className="site-check-visibility-card site-check-phrase-confirm"
      aria-labelledby="site-check-phrase-title"
    >
      <div className="site-check-visibility-head">
        <h2 id="site-check-phrase-title" className="site-check-report-title">
          {copy.visibilityCardTitle}
        </h2>
        {copy.visibilityCardLead.split("\n\n").map((paragraph) => (
          <p key={paragraph.slice(0, 24)} className="site-check-visibility-lead">
            {paragraph}
          </p>
        ))}
      </div>
      <form className="site-check-visibility-form" onSubmit={onPhraseSubmit}>
        <div className="site-check-confirm-recap" role="status">
          <p className="site-check-finding-headline">{copy.visibilityConfirmRecapTitle}</p>
          <ul className="site-check-confirm-recap-list">
            <li>
              <strong>{locale === "en" ? "Business name" : "שם העסק"}: </strong>
              <span dir="auto">{businessName.trim() || "—"}</span>
            </li>
            <li>
              <strong>{copy.visibilityBusinessActivityLabel}: </strong>
              <span dir="auto">{areaLine.trim() || "—"}</span>
            </li>
            <li>
              <strong>{copy.visibilitySearchFromLabel}: </strong>
              <span dir="auto">{searchRecapLabel}</span>
            </li>
            <li>
              <strong>{locale === "en" ? "Phrases" : "ביטויים"}: </strong>
              <span dir="auto">{activePhrases.join(" · ") || "—"}</span>
            </li>
          </ul>
          {genericName ? (
            <p className="site-check-alert" role="alert">
              {copy.visibilityGenericNameWarning}
            </p>
          ) : null}
          {unsupportedCustom ? (
            <p className="site-check-alert" role="alert">
              {copy.visibilityUnsupportedSettlement}
            </p>
          ) : null}
        </div>
        <div className="site-check-profile-grid">
          <label>
            <span>{locale === "en" ? "Business name" : "שם העסק"}</span>
            <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} maxLength={120} />
            {profile.verifyBusinessName ? (
              <span className="site-check-field-hint site-check-field-hint--warn">
                {copy.visibilityFieldNeedsConfirmation}
              </span>
            ) : null}
          </label>
          <label>
            <span>{locale === "en" ? "Business type" : "סוג העסק"}</span>
            <select
              className="site-check-market-select"
              value={businessModel}
              onChange={(e) => setBusinessModel(e.target.value as BusinessModel)}
            >
              {(["local", "services", "store", "saas", "mixed"] as const).map((model) => (
                <option key={model} value={model}>
                  {businessTypeLabel(model, locale)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{locale === "en" ? "Market" : "שוק"}</span>
            {profile.alternateMarkets.length > 0 ? (
              <select
                className="site-check-market-select"
                value={marketCode}
                onChange={(e) => {
                  const opt = profile.alternateMarkets.find((m) => m.countryCode === e.target.value);
                  setMarketCode(e.target.value);
                  setMarketLabel(opt?.countryLabel ?? profile.targetMarket.countryLabel);
                }}
              >
                <option value={profile.targetMarket.countryCode}>{profile.targetMarket.countryLabel}</option>
                {profile.alternateMarkets.map((m) => (
                  <option key={m.countryCode} value={m.countryCode}>
                    {m.countryLabel}
                  </option>
                ))}
              </select>
            ) : profile.needsMarketConfirmation ? (
              <input
                className="site-check-market-input"
                value={marketLabel}
                onChange={(e) => setMarketLabel(e.target.value)}
                placeholder={locale === "en" ? "Region or country" : "אזור או מדינה"}
              />
            ) : (
              <input value={marketLabel} onChange={(e) => setMarketLabel(e.target.value)} />
            )}
          </label>
          <label className="site-check-profile-grid-wide">
            <span>{copy.visibilityBusinessActivityLabel}</span>
            <input
              value={areaLine}
              onChange={(e) => setAreaLine(e.target.value)}
              placeholder={locale === "en" ? "Cities, regions you serve…" : "ערים, אזורים — איפה העסק פועל"}
            />
            {profile.verifyServiceAreas ? (
              <span className="site-check-field-hint site-check-field-hint--warn">
                {copy.visibilityFieldNeedsConfirmation}
              </span>
            ) : null}
          </label>
          {showIlSearchPicker ? (
            <>
              <label className="site-check-profile-grid-wide">
                <span>{copy.visibilitySearchFromLabel}</span>
                <select
                  className="site-check-search-location-select"
                  value={customMatch ? `city:${customMatch.code}` : searchPick}
                  onChange={(e) => {
                    setCustomSettlement("");
                    setSearchPick(e.target.value);
                  }}
                >
                  <option value="country">{ilPicker.countryLabel}</option>
                  {ilPicker.cities.map((c) => (
                    <option key={c.code} value={`city:${c.code}`}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="site-check-profile-grid-wide">
                <span>{locale === "en" ? "Other settlement" : "יישוב אחר"}</span>
                <input
                  value={customSettlement}
                  onChange={(e) => setCustomSettlement(e.target.value)}
                  placeholder={copy.visibilitySettlementCustomPlaceholder}
                  dir="auto"
                />
              </label>
            </>
          ) : null}
          <label className="site-check-profile-grid-wide">
            <span>{locale === "en" ? "Main offerings" : "מה העסק מציע"}</span>
            <input value={offeringLine} onChange={(e) => setOfferingLine(e.target.value)} />
          </label>
        </div>
        <p className="site-check-field-hint site-check-phrase-discovery-hint">{copy.visibilityPhraseDiscoveryHint}</p>
        {phraseBrandError ? (
          <p className="site-check-alert site-check-alert--error" role="alert">
            {phraseBrandError}
          </p>
        ) : null}
        <div className="site-check-visibility-queries">
          {phraseMeta.map((meta, index) => (
            <label key={meta.label} className="site-check-visibility-field">
              <span>{meta.label}</span>
              <input
                type="text"
                value={phrases[index] ?? ""}
                onChange={(e) => {
                  const next = [...phrases];
                  next[index] = e.target.value;
                  setPhrases(next);
                  if (phraseBrandError) setPhraseBrandError("");
                }}
                required={index < 2}
                maxLength={80}
                dir="auto"
              />
              {meta.source ? <span className="site-check-visibility-source">{meta.source}</span> : null}
            </label>
          ))}
        </div>
        <div className="site-check-visibility-actions">
          <button
            type="submit"
            className="btn btn-primary btn-lg site-check-visibility-btn"
            disabled={submitBlocked}
          >
            {copy.visibilityButton}
          </button>
          {quotaError ? (
            <div className="site-check-confirm-quota" role="alert">
              <p className="site-check-alert site-check-alert--error">{quotaError}</p>
              {onRequestManualCheck ? (
                <button
                  type="button"
                  className="btn btn-primary btn-lg site-check-visibility-btn site-check-manual-after-quota"
                  onClick={onRequestManualCheck}
                >
                  {copy.visibilityManualCheckButton}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </form>
    </section>
  );
}