import assert from "node:assert/strict";
import { pickTrendChartXLabelIndices } from "./admin-trend-chart-labels";

function minGapBetweenSelected(flags: boolean[]): number {
  const idx = flags.map((f, i) => (f ? i : -1)).filter((i) => i >= 0);
  let min = Infinity;
  for (let j = 1; j < idx.length; j++) {
    min = Math.min(min, idx[j] - idx[j - 1]);
  }
  return min;
}

const n30 = 30;
const barSlot30 = Math.max(240, n30 * 28) / n30;
const flags30 = pickTrendChartXLabelIndices(n30, barSlot30);
assert.ok(flags30[0], "first day labeled");
assert.ok(flags30[n30 - 1], "last day labeled");
assert.ok(minGapBetweenSelected(flags30) >= 2, "30d labels not cramped at end");

for (const n of [7, 14, 30, 90]) {
  const barSlot = Math.max(240, n * 28) / n;
  const flags = pickTrendChartXLabelIndices(n, barSlot);
  const count = flags.filter(Boolean).length;
  assert.ok(count >= 2, `range ${n} has endpoints`);
  assert.ok(count <= 12, `range ${n} not overcrowded`);
}

console.log("admin-trend-chart-labels.test OK");