/**
 * PR #32 acceptance — mock providers only. Requires dev on SITE_CHECK_BASE (default :3055).
 *
 * Express (full, same run → confirm + report screenshots):
 *   SITE_CHECK_DEMO_SCENARIO=express_hovalot
 *   SEARCH_VISIBILITY_DEMO_SCENARIO=express_hovalot
 *   BUSINESS_VISIBILITY_AI_PROVIDER=mock SEARCH_VISIBILITY_PROVIDER=mock
 *   node scripts/qa-pr32-acceptance.mjs --flow=express-phrases
 *
 * Express partial (restart dev with partial scenario):
 *   SEARCH_VISIBILITY_DEMO_SCENARIO=express_hovalot_partial (+ same SITE_CHECK_DEMO + mock providers)
 *   node scripts/qa-pr32-acceptance.mjs --flow=he-mobile-partial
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

const EXPRESS_HOST = "https://express-hovalot.co.il/";
const EXPRESS_NAME = "אקספרס הובלות";
const EXPRESS_PHRASES = [
  "הובלות בירושלים",
  "חברות הובלות מומלצות בירושלים",
  "הובלות קטנות בירושלים",
];

const FOREIGN_CHECKS = [
  { re: /חסדאי/, id: "hasdai_he" },
  { re: /hasdai/i, id: "hasdai_en" },
  { re: /menofeyhasdai/i, id: "menofey_domain" },
];

const { chromium, devices } = await import("playwright");
const browser = await chromium.launch();
const report = { base: BASE, at: new Date().toISOString(), flows: [], notes: [] };

async function acceptCookies(page) {
  const btn = page.getByRole("button", { name: "מאשר/ת" });
  if (await btn.isVisible().catch(() => false)) await btn.click();
}

async function ensureChromeClear(page) {
  await acceptCookies(page);
  if (await page.locator(".cookie-consent").isVisible().catch(() => false)) {
    await acceptCookies(page);
    await page.waitForTimeout(500);
  }
  if (await page.locator(".cookie-consent").isVisible().catch(() => false)) {
    throw new Error("cookie_banner_still_visible");
  }
}

async function scrollCaptureTarget(page, selector) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
  }, selector);
  await page.waitForTimeout(350);
}

async function screenshotInView(page, selector, path) {
  await ensureChromeClear(page);
  const loc = page.locator(selector).first();
  await loc.scrollIntoViewIfNeeded();
  await scrollCaptureTarget(page, selector);
  await ensureChromeClear(page);
  await loc.screenshot({ path });
}

async function assertExpressGoogleAiCard(page) {
  const aiCard = page.locator(".site-check-visibility-score-cards article", {
    has: page.locator("h3", { hasText: /סקירות AI של גוגל/ }),
  });
  const value = (await aiCard.locator(".site-check-score-card-value").textContent())?.trim();
  const label = (await aiCard.locator("p").last().textContent())?.trim();
  if (value !== "1/2" || !label?.includes("1 מתוך 2 סקירות שהוצגו")) {
    throw new Error(`google_ai_card: value=${value} label=${label}`);
  }
  const thirdAi = await page
    .locator(".site-check-google-organic-list .site-check-detail-card")
    .nth(2)
    .locator(".site-check-google-ai-overview")
    .textContent();
  if (!thirdAi?.includes("לא הוצגה")) {
    throw new Error(`third_phrase_ai_detail: ${thirdAi}`);
  }
}

async function assertNoForeignBusiness(page, selector = "#site-check-results") {
  const text = await page.locator(selector).innerText();
  for (const { re, id } of FOREIGN_CHECKS) {
    if (re.test(text)) throw new Error(`foreign_business_in_ui: ${id}`);
  }
  const badLinks = await page
    .locator(`${selector} a[href*="menofeyhasdai"], ${selector} a[href*="hasdai"]`)
    .count();
  if (badLinks > 0) throw new Error("foreign_business_link_in_ui");
}

async function assertExpressOrganicLinks(page) {
  const n = await page
    .locator('.site-check-google-organic-list a[href*="express-hovalot.co.il"]')
    .count();
  if (n < 2) throw new Error(`express_organic_links: expected >=2, got ${n}`);
}

async function assertPartialGlance(page) {
  const glance = page.locator(".site-check-partial-glance");
  await glance.waitFor({ state: "visible", timeout: 8000 });
  const t = (await glance.textContent())?.trim() ?? "";
  if (!/נמצא ב־?2/.test(t) || !/ביטוי אחד/.test(t)) {
    throw new Error(`partial_glance_unreadable: ${t}`);
  }
}

async function waitScanDone(page) {
  await page.locator("#site-check-results").scrollIntoViewIfNeeded().catch(() => undefined);
  await page
    .locator("#site-check-results .site-check-running")
    .waitFor({ state: "hidden", timeout: 240_000 })
    .catch(() => undefined);
  const scanErr = page.locator("#site-check-results .site-check-error-block .site-check-alert--error");
  const phrase = page.locator(".site-check-phrase-confirm");
  const stack = page.locator(".site-check-visibility-stack");
  try {
    await Promise.race([
      phrase.waitFor({ state: "visible", timeout: 120_000 }),
      stack.waitFor({ state: "visible", timeout: 120_000 }),
    ]);
  } catch {
    if (await scanErr.isVisible().catch(() => false)) {
      const msg = await scanErr.textContent();
      throw new Error(`scan_error: ${msg?.trim() ?? "unknown"}`);
    }
    throw new Error("scan_timeout: phrase confirm did not appear");
  }
}

async function fillPhraseInputs(page, editPhrases) {
  const inputs = page.locator(".site-check-visibility-queries input[type='text']");
  const count = await inputs.count();
  const edited = [];
  for (let i = 0; i < Math.min(3, count); i++) {
    const val = editPhrases?.[i];
    if (val != null) {
      await inputs.nth(i).fill(val);
      edited.push(val);
    }
  }
  return { edited, phraseInputs: count };
}

async function confirmVisibilityRun(page) {
  await page.getByRole("button", { name: /בדקו את הביטויים|Check these phrases/i }).click();
  await page.locator(".site-check-visibility-stack").waitFor({ timeout: 120_000 });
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
  return await page.evaluate(() => window.__leadSubmitEvents?.length ?? 0);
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
    await ensureChromeClear(page);
    await page.locator("#site-check-url").click();
    await page.locator("#site-check-url").fill(spec.url);
    row.urlFieldValue = await page.inputValue("#site-check-url");
    await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes("/api/site-check") && r.status() === 200,
        { timeout: 120_000 },
      ),
      page.locator(".site-check-url-btn").click(),
    ]);
    await waitScanDone(page);
    if (spec.assertExpress) {
      await page
        .waitForFunction(
          () => {
            const el = document.querySelector(".site-check-phrase-confirm .site-check-profile-grid input");
            return el instanceof HTMLInputElement && el.value.includes("אקספרס");
          },
          { timeout: 60_000 },
        )
        .catch(() => undefined);
    }

    let edited = [];
    let phraseInputs = 0;

    if (spec.phrases?.length) {
      const fill = await fillPhraseInputs(page, spec.phrases);
      edited = fill.edited;
      phraseInputs = fill.phraseInputs;
      if (spec.assertExpress) {
        await assertNoForeignBusiness(page, ".site-check-phrase-confirm");
      }
      const shotConfirm = join(OUT, "PR32_express_phrases_confirm_he_mobile.png");
      await screenshotInView(page, ".site-check-phrase-confirm", shotConfirm);
      row.confirmScreenshot = shotConfirm;
      await confirmVisibilityRun(page);
    } else {
      const fill = await fillPhraseInputs(page, null);
      phraseInputs = fill.phraseInputs;
      await confirmVisibilityRun(page);
    }

    row.phrasesEditable = phraseInputs >= 3;
    row.phrasesUsed = edited.length ? edited : "default";

    if (spec.assertExpress) {
      await assertNoForeignBusiness(page);
      await assertExpressOrganicLinks(page);
      if (!spec.assertPartialGlance) await assertExpressGoogleAiCard(page);
      row.expressConsistency = "ok";
    }

    if (spec.assertPartialGlance) {
      await assertPartialGlance(page);
      row.partialGlance = "ok";
    }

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
    await ensureChromeClear(page);
    await page.locator(".site-check-visibility-stack").first().scrollIntoViewIfNeeded();
    await scrollCaptureTarget(page, ".site-check-visibility-stack");
    await ensureChromeClear(page);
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
      url: EXPRESS_HOST,
      captureLead: false,
      assertExpress: true,
      assertPartialGlance: true,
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
      url: EXPRESS_HOST,
      phrases: EXPRESS_PHRASES,
      captureLead: false,
      assertExpress: true,
    });
  }
}

await browser.close();
const jsonPath = join(OUT, "PR32_ACCEPTANCE.json");
writeFileSync(jsonPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));

const failed = report.flows.some((f) => f.error);
if (failed) {
  console.error("QA acceptance failed — see flows[].error");
  process.exit(1);
}