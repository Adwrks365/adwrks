"use client";

import { servicesForDisplay } from "@/lib/business-visibility/service-phrases";
import { FormEvent, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { scrollToVisibilityConfirm } from "@/lib/site-check/visibility-scroll";
import { SiteCheckAutomatedDisclaimer } from "@/components/tools/SiteCheckAutomatedDisclaimer";
import type { SiteCheckCopy } from "@/lib/pages/site-check/copy";
import type { BusinessModel, BusinessProfile } from "@/lib/business-visibility/types";
import type { SiteCheckReport } from "@/lib/site-check/types";
import { assertDiscoveryPhrasesValid } from "@/lib/business-visibility/discovery-phrase-validation";
import { formatServiceAreasForDisplay } from "@/lib/business-visibility/format-service-areas-display";
import { isGenericBusinessName } from "@/lib/business-visibility/business-name-quality";
import {
  defaultPickerValue,
  matchIsraelSearchCity,
  pickerOptions,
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

type SearchLocationMode = "local" | "country" | "other";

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

function Step2Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: "scan" | "business" | "offer" | "search" | "phrases";
  children: ReactNode;
}) {
  return (
    <section className="site-check-step2-panel" aria-labelledby={`step2-${icon}`}>
      <h3 id={`step2-${icon}`} className="site-check-step2-panel-title">
        <span className={`site-check-step2-icon site-check-step2-icon--${icon}`} aria-hidden />
        {title}
      </h3>
      <div className="site-check-step2-panel-body">{children}</div>
    </section>
  );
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
  const [areaLine, setAreaLine] = useState(
    formatServiceAreasForDisplay(profile.serviceAreas, profile.audienceRegions),
  );
  const [physicalLine, setPhysicalLine] = useState(profile.physicalLocation ?? "");
  const [marketLabel, setMarketLabel] = useState(profile.targetMarket.label);
  const [marketCode, setMarketCode] = useState(profile.targetMarket.countryCode);
  const [phrases, setPhrases] = useState(["", "", ""]);
  const [phraseBrandError, setPhraseBrandError] = useState("");
  const [searchPick, setSearchPick] = useState("country");
  const [searchMode, setSearchMode] = useState<SearchLocationMode>("country");
  const [customSettlement, setCustomSettlement] = useState("");

  const ilPicker = useMemo(() => pickerOptions(locale), [locale]);
  const showIlSearchPicker = marketCode.toUpperCase() === "IL";

  const detectedLocal = useMemo(() => {
    const pickPhysical = profile.physicalLocation ? matchIsraelSearchCity(profile.physicalLocation) : null;
    if (pickPhysical) {
      return {
        code: pickPhysical.code,
        label: locale === "en" ? pickPhysical.nameEn : pickPhysical.nameHe,
      };
    }
    const pick = defaultPickerValue(profile.serviceAreas, profile.targetMarket.countryCode, profile.physicalLocation);
    if (pick.startsWith("city:")) {
      const code = Number.parseInt(pick.replace("city:", ""), 10);
      const row = ilPicker.cities.find((c) => c.code === code);
      if (row) return row;
    }
    return null;
  }, [profile, ilPicker.cities, locale]);

  const localSearchLabel = useMemo(() => {
    if (!detectedLocal) return copy.visibilitySearchModeLocal;
    return `${copy.visibilitySearchModeLocal}: ${detectedLocal.label}`;
  }, [copy.visibilitySearchModeLocal, detectedLocal]);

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
        setSearchMode("other");
      } else {
        setSearchPick("country");
        setSearchMode("country");
      }
      setCustomSettlement("");
      return;
    }
    setBusinessName(profile.businessName ?? "");
    setBusinessModel(profile.businessModel);
    setOfferingLine(servicesForDisplay(profile.offerings).join(", "));
    setAreaLine(formatServiceAreasForDisplay(profile.serviceAreas, profile.audienceRegions));
    setPhysicalLine(profile.physicalLocation ?? "");
    setMarketLabel(profile.targetMarket.label);
    setMarketCode(profile.targetMarket.countryCode);
    setPhrases([seeds[0]?.text ?? "", seeds[1]?.text ?? "", seeds[2]?.text ?? ""]);
    const defaultPick = defaultPickerValue(
      profile.serviceAreas,
      profile.targetMarket.countryCode,
      profile.physicalLocation,
    );
    setSearchPick(defaultPick);
    if (defaultPick === "country" || !detectedLocal) setSearchMode("country");
    else if (defaultPick === `city:${detectedLocal.code}`) setSearchMode("local");
    else setSearchMode("other");
    setCustomSettlement("");
  }, [profile, siteReport.inputUrl, seeds, confirmDraft, detectedLocal]);

  const activePhrases = useMemo(() => phrases.map((p) => p.trim()).filter(Boolean), [phrases]);
  const genericName = useMemo(
    () => isGenericBusinessName(businessName, activePhrases),
    [businessName, activePhrases],
  );

  const inferenceIncomplete = useMemo(() => {
    const offerCount = servicesForDisplay(
      offeringLine
        .split(/[,،]/)
        .map((o) => o.trim())
        .filter(Boolean),
    ).length;
    return offerCount === 0 || seeds.filter((s) => s.text?.trim()).length < 2;
  }, [offeringLine, seeds]);

  const customMatch = useMemo(() => {
    const t = customSettlement.trim();
    if (!t) return null;
    return matchIsraelSearchCity(t);
  }, [customSettlement]);

  const unsupportedCustom = searchMode === "other" && Boolean(customSettlement.trim()) && !customMatch;

  const effectiveSelection = useMemo((): SearchLocationSelection => {
    if (searchMode === "country" || !showIlSearchPicker) {
      return { granularity: "country" };
    }
    if (searchMode === "local" && detectedLocal) {
      const cityLabel = locale === "en" ? detectedLocal.label : detectedLocal.label;
      return { granularity: "city", locationCode: detectedLocal.code, cityLabel };
    }
    if (customMatch) {
      const cityLabel = locale === "en" ? customMatch.nameEn : customMatch.nameHe;
      return { granularity: "city", locationCode: customMatch.code, cityLabel };
    }
    return selectionFromPickerValue(searchPick, locale);
  }, [searchMode, showIlSearchPicker, detectedLocal, customMatch, searchPick, locale]);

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
    disabled || unsupportedCustom || (searchMode === "other" && Boolean(customSettlement.trim()) && !customMatch);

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
      className="site-check-visibility-card site-check-phrase-confirm site-check-step2"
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
      <form className="site-check-visibility-form site-check-step2-form" onSubmit={onPhraseSubmit}>
        <div className="site-check-step2-scan-done" role="status">
          <span className="site-check-step2-icon site-check-step2-icon--scan" aria-hidden />
          <p>{copy.visibilityStep2ScanDone}</p>
        </div>

        {inferenceIncomplete ? (
          <p className="site-check-alert site-check-step2-incomplete-hint" role="status">
            {copy.visibilityInferenceIncompleteHint}
          </p>
        ) : null}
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

        <Step2Section title={copy.visibilityStep2SectionBusiness} icon="business">
          <div className="site-check-profile-grid site-check-step2-fields">
            <label>
              <span>{locale === "en" ? "Business name" : "שם העסק"}</span>
              <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} maxLength={120} />
              {profile.verifyBusinessName ? (
                <span className="site-check-field-hint site-check-field-hint--warn">
                  {copy.visibilityFieldNeedsConfirmation}
                </span>
              ) : profile.confidence === "high" && profile.businessName ? (
                <span className="site-check-field-hint site-check-field-hint--ok">{copy.visibilityFieldVerified}</span>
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
              ) : (
                <input value={marketLabel} onChange={(e) => setMarketLabel(e.target.value)} />
              )}
            </label>
            <label className="site-check-profile-grid-wide">
              <span>{copy.visibilityBusinessActivityLabel}</span>
              <input
                value={areaLine}
                onChange={(e) => setAreaLine(e.target.value)}
                placeholder={locale === "en" ? "Regions you serve…" : "אזורים שבהם פועל העסק"}
              />
              {profile.verifyServiceAreas ? (
                <span className="site-check-field-hint site-check-field-hint--warn">
                  {copy.visibilityFieldNeedsConfirmation}
                </span>
              ) : null}
            </label>
            {physicalLine || profile.physicalLocation ? (
              <label className="site-check-profile-grid-wide">
                <span>{copy.visibilityPhysicalLocationLabel}</span>
                <input
                  value={physicalLine}
                  onChange={(e) => setPhysicalLine(e.target.value)}
                  placeholder={locale === "en" ? "Office address (optional)" : "משרד או סניף (אופציונלי)"}
                  dir="auto"
                />
                <span className="site-check-field-hint">
                  {locale === "en"
                    ? "Physical address does not limit nationwide service areas."
                    : "כתובת פיזית לא מגבילה אזור פעילות ארצי."}
                </span>
              </label>
            ) : null}
          </div>
        </Step2Section>

        <Step2Section title={copy.visibilityStep2SectionOfferings} icon="offer">
          <label className="site-check-step2-fullwidth">
            <span className="visually-hidden">{copy.visibilityStep2SectionOfferings}</span>
            <input
              className="site-check-step2-input"
              value={offeringLine}
              onChange={(e) => setOfferingLine(e.target.value)}
              placeholder={locale === "en" ? "Services or products, comma-separated" : "שירותים או מוצרים, מופרדים בפסיק"}
            />
          </label>
        </Step2Section>

        {showIlSearchPicker ? (
          <Step2Section title={copy.visibilityStep2SectionSearch} icon="search">
            <p className="site-check-field-hint site-check-step2-search-help">{copy.visibilitySearchFromHelp}</p>
            <fieldset className="site-check-search-mode-fieldset">
              <legend className="visually-hidden">{copy.visibilitySearchFromLabel}</legend>
              {detectedLocal && profile.businessModel === "local" ? (
                <label className="site-check-search-mode-option">
                  <input
                    type="radio"
                    name="searchMode"
                    checked={searchMode === "local"}
                    onChange={() => setSearchMode("local")}
                  />
                  <span dir="auto">{localSearchLabel}</span>
                </label>
              ) : null}
              <label className="site-check-search-mode-option">
                <input
                  type="radio"
                  name="searchMode"
                  checked={searchMode === "country"}
                  onChange={() => setSearchMode("country")}
                />
                <span>{copy.visibilitySearchModeCountry}</span>
              </label>
              <label className="site-check-search-mode-option">
                <input
                  type="radio"
                  name="searchMode"
                  checked={searchMode === "other"}
                  onChange={() => setSearchMode("other")}
                />
                <span>{copy.visibilitySearchModeOtherCity}</span>
              </label>
            </fieldset>
            {searchMode === "other" ? (
              <SearchOtherFields
                customSettlement={customSettlement}
                setCustomSettlement={setCustomSettlement}
                searchPick={searchPick}
                setSearchPick={setSearchPick}
                customMatch={customMatch}
                ilPicker={ilPicker}
                copy={copy}
              />
            ) : null}
          </Step2Section>
        ) : null}

        <Step2Section title={copy.visibilityStep2SectionPhrases} icon="phrases">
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
                  className="site-check-step2-input"
                  value={phrases[index] ?? ""}
                  onChange={(e) => {
                    const next = [...phrases];
                    next[index] = e.target.value;
                    setPhrases(next);
                    if (phraseBrandError) setPhraseBrandError("");
                  }}
                  required={index === 0}
                  maxLength={80}
                  dir="auto"
                  placeholder={
                    seeds[index]?.text
                      ? undefined
                      : locale === "en"
                        ? "Add a phrase if missing"
                        : "הוסיפו ביטוי אם חסר"
                  }
                />
                {meta.source ? <span className="site-check-visibility-source">{meta.source}</span> : null}
              </label>
            ))}
          </div>
        </Step2Section>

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
        <SiteCheckAutomatedDisclaimer text={copy.automatedResultsDisclaimer} />
      </form>
    </section>
  );
}

function SearchOtherFields({
  customSettlement,
  setCustomSettlement,
  searchPick,
  setSearchPick,
  customMatch,
  ilPicker,
  copy,
}: {
  customSettlement: string;
  setCustomSettlement: (v: string) => void;
  searchPick: string;
  setSearchPick: (v: string) => void;
  customMatch: ReturnType<typeof matchIsraelSearchCity>;
  ilPicker: ReturnType<typeof pickerOptions>;
  copy: SiteCheckCopy;
}) {
  return (
    <div className="site-check-search-other site-check-step2-fields">
      <label className="site-check-step2-fullwidth">
        <span>{copy.visibilitySettlementCustomPlaceholder}</span>
        <input
          value={customSettlement}
          onChange={(e) => setCustomSettlement(e.target.value)}
          placeholder={copy.visibilitySettlementCustomPlaceholder}
          dir="auto"
        />
      </label>
      {!customSettlement.trim() ? (
        <label className="site-check-step2-fullwidth">
          <span>{copy.visibilitySearchModeOtherCity}</span>
          <select
            className="site-check-search-location-select"
            value={customMatch ? `city:${customMatch.code}` : searchPick}
            onChange={(e) => setSearchPick(e.target.value)}
          >
            {ilPicker.cities.map((c) => (
              <option key={c.code} value={`city:${c.code}`}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </div>
  );
}