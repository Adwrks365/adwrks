/** Customer-facing “business activity” field — cities/regions served, not search location. */
export function formatServiceAreasForDisplay(
  serviceAreas: readonly string[],
  audienceRegions?: readonly string[],
): string {
  const cities = serviceAreas.map((a) => a.trim()).filter(Boolean);
  const regions = (audienceRegions ?? []).map((r) => r.trim()).filter(Boolean);

  if (cities.length === 0) return regions.join(", ");

  if (regions.length === 1) {
    const region = regions[0]!;
    const primary = cities[0];
    if (primary && region.includes(primary) && region.length > primary.length) {
      return region;
    }
  }

  const out = [...cities];
  for (const region of regions) {
    if (!out.some((c) => region.includes(c) || c.includes(region))) {
      out.push(region);
    }
  }
  return out.join(", ");
}