/**
 * Service area menu geography — cities appear once, correct region.
 * npx tsx scripts/qa-location-nav-groups.mjs
 */
import { serviceAreaGroups } from "../src/lib/pages/locations/nav.ts";

const EXPECTED = {
  north: ["haifa", "karmiel", "akko", "afula", "krayot"],
  sharon: ["netanya", "herzliya", "hadera", "kfar-saba", "raanana"],
  center: ["tel-aviv", "ramat-gan", "petah-tikva", "rishon-lezion", "holon", "bat-yam"],
  south: ["beer-sheva", "ashdod", "ashkelon"],
  jerusalem: ["jerusalem"],
};

let failed = 0;

for (const locale of ["he", "en"]) {
  const groups = serviceAreaGroups(locale);
  const seen = new Map();

  for (const group of groups) {
    const want = EXPECTED[group.id];
    if (!want) {
      console.error("FAIL unknown group", locale, group.id);
      failed++;
      continue;
    }
    const ids = group.cities.map((c) => c.id);
    if (JSON.stringify(ids) !== JSON.stringify(want)) {
      console.error("FAIL group cities", locale, group.id, "got", ids, "want", want);
      failed++;
    }
    for (const id of ids) {
      if (seen.has(id)) {
        console.error("FAIL duplicate city", locale, id, seen.get(id), "and", group.id);
        failed++;
      }
      seen.set(id, group.id);
    }

    const labels = new Set();
    if (group.regionPageLabel) {
      if (labels.has(group.regionPageLabel)) {
        console.error("FAIL duplicate nav label (region)", locale, group.id, group.regionPageLabel);
        failed++;
      }
      labels.add(group.regionPageLabel);
    }
    for (const city of group.cities) {
      if (labels.has(city.label)) {
        console.error("FAIL duplicate nav label", locale, group.id, city.label);
        failed++;
      }
      labels.add(city.label);
    }
    if (group.regionPageLabel && group.label === group.cities[0]?.label) {
      console.error("FAIL region group conflates title and first city", locale, group.id);
      failed++;
    }
  }

  const order = groups.map((g) => g.id).join(",");
  if (order !== "north,sharon,center,south,jerusalem") {
    console.error("FAIL group order", locale, order);
    failed++;
  }
}

console.log(failed ? "FAILED" : "OK nav groups", failed);
process.exit(failed ? 1 : 0);