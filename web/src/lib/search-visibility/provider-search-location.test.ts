import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DATAFORSEO_COUNTRY_CODE,
  resolveProviderSearchLocation,
  matchIsraelSearchCity,
  suggestSearchCityFromServiceAreas,
  defaultPickerValue,
} from "./provider-search-location";

describe("resolveProviderSearchLocation", () => {
  it("Jerusalem uses verified city code 1007978", () => {
    const r = resolveProviderSearchLocation({
      countryCode: "IL",
      locale: "he",
      searchLocation: { granularity: "city", locationCode: 1007978, cityLabel: "ירושלים" },
    });
    assert.equal(r.locationCode, 1007978);
    assert.equal(r.reportSearchLabel, "ירושלים, ישראל");
    assert.equal(r.granularity, "city");
  });

  it("Haifa city code matches label", () => {
    const r = resolveProviderSearchLocation({
      countryCode: "IL",
      locale: "he",
      searchLocation: { granularity: "city", locationCode: 1007852, cityLabel: "חיפה" },
    });
    assert.equal(r.locationCode, 1007852);
    assert.equal(r.reportSearchLabel, "חיפה, ישראל");
  });

  it("Tel Aviv city code matches label", () => {
    const r = resolveProviderSearchLocation({
      countryCode: "IL",
      locale: "he",
      searchLocation: { granularity: "city", locationCode: 1023191, cityLabel: "תל אביב" },
    });
    assert.equal(r.locationCode, 1023191);
    assert.match(r.reportSearchLabel, /תל אביב/);
  });

  it("countrywide IL uses country code", () => {
    const r = resolveProviderSearchLocation({
      countryCode: "IL",
      locale: "he",
      searchLocation: { granularity: "country" },
    });
    assert.equal(r.locationCode, DATAFORSEO_COUNTRY_CODE.IL);
    assert.equal(r.reportSearchLabel, "ישראל");
    assert.equal(r.granularity, "country");
  });

  it("unsupported settlement text does not map to a city code", () => {
    assert.equal(matchIsraelSearchCity("מושב אדום"), null);
  });

  it("suggests Haifa when northern activity lists חיפה", () => {
    const city = suggestSearchCityFromServiceAreas(["הצפון", "חיפה", "טבריה"]);
    assert.equal(city?.code, 1007852);
    assert.equal(defaultPickerValue(["הצפון", "חיפה"], "IL"), "city:1007852");
  });
});