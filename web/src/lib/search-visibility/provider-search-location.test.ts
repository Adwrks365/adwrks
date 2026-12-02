import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DATAFORSEO_COUNTRY_CODE,
  resolveProviderSearchLocation,
} from "./provider-search-location";

describe("resolveProviderSearchLocation", () => {
  it("Jerusalem uses city code and combined label", () => {
    const r = resolveProviderSearchLocation({
      countryCode: "IL",
      serviceArea: "ירושלים",
      locale: "he",
    });
    assert.equal(r.locationCode, 1007856);
    assert.equal(r.reportSearchLabel, "ירושלים, ישראל");
    assert.equal(r.granularity, "city");
  });

  it("unknown area falls back to country default", () => {
    const r = resolveProviderSearchLocation({
      countryCode: "IL",
      serviceArea: "אזור לא ממופה",
      locale: "he",
    });
    assert.equal(r.locationCode, DATAFORSEO_COUNTRY_CODE.IL);
    assert.equal(r.reportSearchLabel, "ישראל");
    assert.equal(r.granularity, "country");
  });

  it("no service area uses country default", () => {
    const r = resolveProviderSearchLocation({
      countryCode: "IL",
      serviceArea: null,
      locale: "en",
    });
    assert.equal(r.locationCode, 2376);
    assert.equal(r.reportSearchLabel, "Israel");
    assert.equal(r.granularity, "country");
  });
});