/**
 * PR #32 acceptance — mock providers only. Requires dev on SITE_CHECK_BASE (default :3055):
 *   BUSINESS_VISIBILITY_AI_PROVIDER=mock SEARCH_VISIBILITY_PROVIDER=mock
 * Partial Google mock: SEARCH_VISIBILITY_DEMO_SCENARIO=partial (restart dev before --flow=he-mobile-partial)
 *
 * Usage: node scripts/qa-pr32-acceptance.mjs [--flow=all|he-mobile-full|he-mobile-partial|en-desktop-full|express-phrases]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "migration-audit/site-check");
mkdirSync(OUT, { recursive: true });
const BASE = (process.env.SITE_CHECK_BASE ?? "http://localhost:3055").replace(/\/$/, "");

const flowArg = process.argv.find((a) => a.startsWith("--flow="))?.split("=")[1] ?? "all";
const FLOWS =
  flowArg === "all"
    ? ["he-mobile-full", "he-mobile-partial", "en-desktop-full", "express-phrases"]
    : [flowArg];

const EXPRESS_PHRASES = [
  "הובלות בירושלים",
  "חברות הובלות מומלצות בירושלים",
  "הובלות קטנות בירושלים",
];

const { chromium, devices } = await import("playwright");
const browser = await chromium.launch();
const report = { base: BASE, at: new Date().toISOString(), flows: [], notes: [] };

async function acceptCookies(page) {
  const btn = page.getByRole("button", { name: /מאשר|מסכים|Accept|agree/i });
  if (await btn.isVisible().catch(() => false)) await btn.click();
}

async function waitScanDone(page) {
  await page.locator("#site-check-results").scrollIntoViewIfNeeded().catch(() => undefined);
  await page
    .locator("#site-check-results .site-check-running")
    .waitFor({ state: "hidden", timeout: 240_000 })
    .catch(() => undefined);
  const phrase = page.locator(".site-check-phrase-confirm");
  const err = page.locator("#site-check-results .site-check-alert--error");
  await Promise.race([
    phrase.waitFor({ state: "visible", timeout: 240_000 }),
    err.waitFor({ state: "visible", timeout: 240_000 }).then(async () => {
      const msg = await err.textContent();
      throw new Error(`scan_error: ${msg?.trim() ?? "unknown"}`);
    }),
  ]);
}

async function runVisibilityFromPhrases(page, locale, editPhrases) {
  const inputs = page.locator(".site-check-phrase-confirm input[type='text']");
  const count = await inputs.count();
  const edited = [];
  for (let i = 0; i < Math.min(3, count); i++) {
    const val = editPhrases?.[i];
    if (val != null) {
      await inputs.nth(i).fill(val);
      edited.push(val);
    }
  }
  await page.getByRole("button", { name: /בדקו את הביטויים|Check these phrases/i }).click();
  await page.locator(".site-check-visibility-stack").waitFor({ timeout: 120_000 });
  return { edited, phraseInputs: count };
}

async function assertReportBeforeForm(page) {
  const vis = await page.locator(".site-check-visibility-stack").first().boundingBox();
  const form = await page.locator(".site-check-offer--in-report").first().boundingBox();
  const details = await page.locator(".site-check-what-checked").first().boundingBox();
  if (!vis || !form) return { ok: false, reason: "missing_visibility_or_form" };
  const detailsBeforeForm = details ? details.y < form.y : true;
  return { ok: vis.y < form.y && detailsBeforeForm, visY: vis.y, formY: form.y, detailsY: details?.y ?? null };
}

async function mockLeadAndSubmit(page) {
  await page.route("**/api/contact/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    }),
  );
  await page.locator("#site-check-privacy-in, #site-check-privacy").first().check({ force: true });
  await page.locator("#site-check-name-in, #site-check-name").first().fill("PR32 QA");
  await page.locator("#site-check-phone-in, #site-check-phone").first().fill("0500000000");
  await page.locator(".site-check-offer-submit").first().click();
  await page.waitForTimeout(1500);
  const leadSubmitCount = await page.evaluate(() => window.__leadSubmitEvents?.length ?? 0);
  return leadSubmitCount;
}

async function runFlow(spec) {
  const isMobile = spec.device === "mobile";
  const context = await browser.newContext({
    ...(isMobile ? devices["iPhone 13"] : {}),
    locale: spec.locale === "en" ? "en-US" : "he-IL",
    viewport: isMobile ? devices["iPhone 13"].viewport : { width: 1280, height: 900 },
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__leadSubmitEvents = [];
    window.dataLayer = window.dataLayer ?? [];
    const push = window.dataLayer.push.bind(window.dataLayer);
    window.dataLayer.push = function (...args) {
      for (const a of args) {
        if (a && typeof a === "object" && a.event === "lead_submit") window.__leadSubmitEvents.push(a);
      }
      return push(...args);
    };
  });

  const row = { id: spec.id, path: spec.path, urlToCheck: spec.url };
  try {
    await page.goto(`${BASE}${spec.path}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await acceptCookies(page);
    await page.locator("#site-check-url").fill(spec.url);
    await page.locator(".site-check-url-btn").click();
    await waitScanDone(page);

    if (spec.phrases?.length) {
      const shotConfirm = join(OUT, "PR32_express_phrases_confirm_he_mobile.png");
      await page.locator(".site-check-phrase-confirm").screenshot({ path: shotConfirm });
      row.confirmScreenshot = shotConfirm;
    }

    const { edited, phraseInputs } = await runVisibilityFromPhrases(page, spec.locale, spec.phrases);
    row.phrasesEditable = phraseInputs >= 3;
    row.phrasesUsed = edited.length ? edited : "default";

    row.hasScoreCards = await page.locator(".site-check-visibility-score-cards").isVisible();
    row.partialBanner = await page.locator(".site-check-partial-headline").isVisible().catch(() => false);
    row.partialMissingBlock = await page.locator(".site-check-partial-missing").isVisible().catch(() => false);
    row.missingRowStyle = await page.locator(".site-check-row-missing").count();

    const scoreText = await page.locator(".site-check-score-card-value").first().textContent();
    row.firstScoreCard = scoreText?.trim() ?? "";

    const layout = await assertReportBeforeForm(page);
    row.reportBeforeForm = layout;

    if (spec.captureLead) {
      row.leadSubmitCount = await mockLeadAndSubmit(page);
    }

    const shot = join(OUT, `PR32_${spec.id}.png`);
    await page.locator("#site-check-results").screenshot({ path: shot, fullPage: true });
    row.screenshot = shot;
  } catch (e) {
    row.error = String(e.message || e);
  }
  report.flows.push(row);
  await context.close();
}

for (const id of FLOWS) {
  if (id === "he-mobile-full") {
    await runFlow({
      id: "he_mobile_full",
      device: "mobile",
      locale: "he",
      path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/",
      url: "menofeyhasdai.co.il",
      captureLead: true,
    });
  } else if (id === "he-mobile-partial") {
    await runFlow({
      id: "he_mobile_partial",
      device: "mobile",
      locale: "he",
      path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/",
      url: "menofeyhasdai.co.il",
      captureLead: false,
    });
  } else if (id === "en-desktop-full") {
    await runFlow({
      id: "en_desktop_full",
      device: "desktop",
      locale: "en",
      path: "/en/website-check/",
      url: "menofeyhasdai.co.il",
      captureLead: false,
    });
  } else if (id === "express-phrases") {
    await runFlow({
      id: "express_phrases_he_mobile",
      device: "mobile",
      locale: "he",
      path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/",
      url: "menofeyhasdai.co.il",
      phrases: EXPRESS_PHRASES,
      captureLead: false,
    });
  }
}

await browser.close();
const jsonPath = join(OUT, "PR32_ACCEPTANCE.json");
writeFileSync(jsonPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));