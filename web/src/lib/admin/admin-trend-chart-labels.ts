/** X-axis date labels with minimum spacing so ticks do not overlap (display only). */

const MIN_X_LABEL_CENTER_GAP = 40;

export function pickTrendChartXLabelIndices(pointCount: number, barSlotWidth: number): boolean[] {
  const flags = Array.from({ length: pointCount }, () => false);
  if (pointCount === 0) return flags;
  if (pointCount === 1) {
    flags[0] = true;
    return flags;
  }

  const slot = Math.max(barSlotWidth, 1);
  const minIndexGap = Math.max(1, Math.ceil(MIN_X_LABEL_CENTER_GAP / slot));
  const stride = Math.max(minIndexGap, Math.ceil(pointCount / 7));

  const candidates = new Set<number>([0, pointCount - 1]);
  for (let i = stride; i < pointCount - 1; i += stride) {
    candidates.add(i);
  }

  const sorted = [...candidates].sort((a, b) => a - b);
  const selected: number[] = [];

  for (const idx of sorted) {
    if (selected.length === 0) {
      selected.push(idx);
      continue;
    }
    const prev = selected[selected.length - 1];
    if (idx - prev < minIndexGap) {
      if (idx === pointCount - 1) {
        while (selected.length > 1 && idx - selected[selected.length - 1] < minIndexGap) {
          selected.pop();
        }
        if (selected[selected.length - 1] !== idx) selected.push(idx);
      }
      continue;
    }
    selected.push(idx);
  }

  if (!selected.includes(pointCount - 1)) {
    while (selected.length > 1 && pointCount - 1 - selected[selected.length - 1] < minIndexGap) {
      selected.pop();
    }
    selected.push(pointCount - 1);
  }

  for (const i of selected) flags[i] = true;
  return flags;
}