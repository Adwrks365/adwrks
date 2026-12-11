import assert from "node:assert/strict";
import { test } from "node:test";
import {
  professionalAuditGoogleVisibilityFixtureAllowed,
  professionalAuditMockMode,
} from "./budget-config";
import { buildProfessionalAuditEstimate, professionalAuditReserveUsd } from "./cost-estimate";
import { estimateGoogleVisibilityCost } from "./google-visibility-estimate";
import { normalizeGoogleVisibilitySettings } from "./google-visibility-config";
import { buildGoogleVisibilityFixtureModule } from "./google-visibility-fixtures";
import { summarizeGoogleVisibilityKpis } from "./google-visibility-serp";
import { suggestGoogleKeywords } from "./suggest-google-keywords";
import { validateProfessionalAuditInput } from "./orchestrator";

test("google visibility cost scales with phrases and depth", () => {
  const base = normalizeGoogleVisibilitySettings({
    approvedKeywords: ["אחד", "שניים", "שלושה", "ארבעה", "חמשה"],
    devices: ["mobile"],
    depth: 100,
    loadAsyncAiOverview: true,
  });
  const five = estimateGoogleVisibilityCost(base);
  const ten = estimateGoogleVisibilityCost({
    ...base,
    approvedKeywords: [...base.approvedKeywords, "שישה", "שבעה", "שמונה", "תשעה", "עשרה"],
  });
  assert.ok(five.totalUsdTypical > 0);
  assert.ok(ten.totalUsdTypical > five.totalUsdTypical);
  assert.ok(five.totalUsdMax >= five.totalUsdTypical);
});

test("validate requires approved google keywords", async () => {
  const bad = await validateProfessionalAuditInput({
    websiteUrl: "https://example.co.il/",
    moduleIds: ["google_visibility"],
    market: { countryCode: "IL", language: "he" },
  });
  assert.equal(bad.ok, false);
  if (!bad.ok) assert.equal(bad.code, "google_visibility_keywords_required");

  const ok = await validateProfessionalAuditInput({
    websiteUrl: "https://example.co.il/",
    moduleIds: ["google_visibility"],
    market: { countryCode: "IL", language: "he" },
    googleVisibility: { approvedKeywords: ["שיווק דיגיטלי תל אביב"] },
  });
  assert.equal(ok.ok, true);
});

test("fixture scenarios and kpis", () => {
  const input = {
    websiteUrl: "https://example.co.il/",
    market: { countryCode: "IL", language: "he" as const },
    moduleIds: ["google_visibility"] as const,
    googleVisibility: { approvedKeywords: ["דוגמה"] },
  };
  const top10 = buildGoogleVisibilityFixtureModule(
    { ...input, moduleIds: ["google_visibility"] },
    "top10",
  );
  const rows = top10.payload.rows as { organicPosition: number | null }[];
  const kpis = summarizeGoogleVisibilityKpis(rows as never);
  assert.equal(kpis.found, 1);
  assert.equal(kpis.top10, 1);

  const notFound = buildGoogleVisibilityFixtureModule(
    { ...input, moduleIds: ["google_visibility"] },
    "not_found",
  );
  const k2 = summarizeGoogleVisibilityKpis(notFound.payload.rows as never);
  assert.equal(k2.notInRange, 1);
});

test("local keyword suggestions", () => {
  const s = suggestGoogleKeywords({
    businessName: "אדוורקס",
    vertical: "שיווק דיגיטלי",
    locationLabel: "תל אביב",
  });
  assert.ok(s.length >= 2);
  assert.ok(s.some((k) => k.includes("תל אביב")));
});

test("depth 100 single phrase ~0.0175 typical mobile async AI", () => {
  const settings = normalizeGoogleVisibilitySettings({
    approvedKeywords: ["אחד"],
    devices: ["mobile"],
    depth: 100,
    loadAsyncAiOverview: true,
  });
  const c = estimateGoogleVisibilityCost(settings);
  assert.ok(Math.abs(c.perTaskUsdTypical - 0.0175) < 0.0005);
  assert.ok(c.totalUsdMax >= c.totalUsdTypical);
});

test("run reservation uses totalUsdMax not typical", () => {
  const est = buildProfessionalAuditEstimate(["google_visibility"], {
    googleVisibility: { approvedKeywords: ["a", "b", "c", "d", "e"], depth: 100 },
    market: { countryCode: "IL", language: "he" },
  });
  assert.equal(professionalAuditReserveUsd(est), est.totalUsdMax);
  assert.ok(est.totalUsdMax >= est.totalUsdTypical);
});

test("mock and google fixtures blocked on Vercel production", () => {
  const prev = { ...process.env };
  try {
    process.env.VERCEL = "1";
    process.env.VERCEL_ENV = "production";
    process.env.PROFESSIONAL_AUDIT_MOCK = "1";
    process.env.PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIXTURE = "1";
    assert.equal(professionalAuditMockMode(), false);
    assert.equal(professionalAuditGoogleVisibilityFixtureAllowed(), false);
  } finally {
    for (const key of Object.keys(prev)) {
      if (prev[key] === undefined) delete process.env[key];
      else process.env[key] = prev[key];
    }
  }
});