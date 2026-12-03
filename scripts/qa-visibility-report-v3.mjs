/**
 * Visibility report v3 acceptance — mock data only (no paid checks, no leads, no real email).
 *
 * Requires a production build in web/ (`npm run build`). Each scenario starts `next start` with its
 * own demo env. Report emails are written to migration-audit/site-check/email-mock/ instead of being
 * sent (REPORT_EMAIL_MOCK_DIR). Screenshots go to migration-audit/site-check/R3_*.png.
 *
 *   node scripts/qa-visibility-report-v3.mjs
 */
import { spawn, execSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WEB = join(ROOT, "web");
const OUT = join(ROOT, "migration-audit/site-check");
const MAIL = join(OUT, "email-mock");
mkdirSync(OUT, { recursive: true });
rmSync(MAIL, { recursive: true, force: true });

const EXPRESS = "https://express-hovalot.co.il/";
const TRACKING_PHRASES = ["שירותי הובלה בירושלים", "חברת הובלות בירושלים"];
const BASE_ENV = {
  BUSINESS_VISIBILITY_AI_PROVIDER: "mock",
  SEARCH_VISIBILITY_PROVIDER: "mock",
  SEARCH_VISIBILITY_DAILY_LIMIT: "50",
  SITE_CHECK_USAGE_SECRET: "qa-local-only",
  REPORT_EMAIL_MOCK_DIR: MAIL,
  RESEND_API_KEY: "",
};

const SECTION = {
  summary: "site-check-summary-title",
  google: "site-check-google-title",
  googleAi: "site-check-google-ai",
  openai: "site-check-ai-title",
  profiles: "site-check-profiles-title",
  health: "site-check-health-title",
  recs: "site-check-recs-title",
};
const sec = (id) => `#${id}`;
const secPanel = (id) => `#${id}-panel`;

async function openReportSection(page, id) {
  const panel = page.locator(secPanel(id));
  if ((await panel.count()) === 0) {
    await page.locator(`button[aria-controls="${id}-panel"]`).click();
    await panel.waitFor({ timeout: 5000 });
  }
}

const SCENARIOS = [
  {
    id: "live",
    port: 3071,
    env: {
      SITE_CHECK_DEMO_SCENARIO: "express_live",
      BUSINESS_VISIBILITY_DEMO_SCENARIO: "express_live",
      SEARCH_VISIBILITY_DEMO_SCENARIO: "express_live",
    },
  },
  {
    id: "goto",
    port: 3074,
    env: {
      SITE_CHECK_DEMO_SCENARIO: "express_live",
      BUSINESS_VISIBILITY_DEMO_SCENARIO: "express_live",
      SEARCH_VISIBILITY_DEMO_SCENARIO: "express_goto",
    },
  },
  {
    id: "positive",
    port: 3072,
    env: {
      SITE_CHECK_DEMO_SCENARIO: "express_hovalot",
      BUSINESS_VISIBILITY_DEMO_SCENARIO: "express_hovalot",
      SEARCH_VISIBILITY_DEMO_SCENARIO: "express_hovalot",
    },
  },
  {
    id: "partial",
    port: 3073,
    env: {
      SITE_CHECK_DEMO_SCENARIO: "express_hovalot",
      BUSINESS_VISIBILITY_DEMO_SCENARIO: "express_clarity",
      SEARCH_VISIBILITY_DEMO_SCENARIO: "express_hovalot_partial",
    },
  },
];

const report = { at: new Date().toISOString(), scenarios: {}, screenshots: [] };
let current = null;
let serverLog = "";

function ok(id) {
  current.asserts.push(id);
}
function assertHas(text, needle, id) {
  if (!text.includes(needle)) throw new Error(`assert_${id}: missing «${needle}» in «${text.slice(0, 400)}»`);
  ok(id);
}
function assertNot(text, needle, id) {
  if (text.includes(needle)) throw new Error(`assert_no_${id}: found «${needle}»`);
  ok(`no_${id}`);
}
function assertTrue(cond, id, detail = "") {
  if (!cond) throw new Error(`assert_${id} ${detail}`);
  ok(id);
}

async function startServer(s) {
  const child = spawn("npx", ["next", "start", "-p", String(s.port)], {
    cwd: WEB,
    env: { ...process.env, ...BASE_ENV, ...s.env },
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  serverLog = "";
  child.stdout.on("data", (d) => (serverLog += d.toString()));
  child.stderr.on("data", (d) => (serverLog += d.toString()));
  const base = `http://localhost:${s.port}`;
  for (let i = 0; i < 90; i += 1) {
    try {
      const res = await fetch(`${base}/`);
      if (res.status < 500) return { child, base };
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`server_${s.id}_not_ready`);
}

function stopServer(child) {
  try {
    execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: "ignore" });
  } catch {
    child.kill();
  }
}

async function clearConsent(page) {
  const btn = page.getByRole("button", { name: /מאשר\/ת|Accept|I agree/i }).first();
  await btn.waitFor({ state: "visible", timeout: 2500 }).catch(() => undefined);
  if (await btn.isVisible().catch(() => false)) await btn.click();
  await page.waitForTimeout(300);
}

async function runToConfirm(page, base, locale) {
  const path = locale === "en" ? "/en/website-check/" : "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/";
  await page.goto(`${base}${path}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await clearConsent(page);
  await page.locator("#site-check-url").fill(EXPRESS);
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url().includes("/api/site-check") && r.request().method() === "POST", {
      timeout: 120_000,
    }),
    page.locator(".site-check-url-btn").click(),
  ]);
  if (res.status() !== 200) throw new Error(`site-check_failed: ${res.status()}`);
  await page.locator(".site-check-phrase-confirm").waitFor({ state: "visible", timeout: 120_000 });
}

async function setJerusalem(page, locale) {
  const area = page
    .locator(".site-check-profile-grid label")
    .filter({ hasText: /אזור פעילות העסק|Business activity area/ })
    .locator("input");
  if (await area.count()) await area.first().fill(locale === "en" ? "Jerusalem" : "ירושלים");
  const select = page.locator(".site-check-search-location-select");
  if (await select.count()) {
    const value = await select.evaluate((el) => {
      const opt = [...el.options].find((o) => /ירושלים|Jerusalem/.test(o.textContent ?? ""));
      return opt?.value ?? null;
    });
    if (value != null) await select.selectOption(value);
  }
}

async function fillTrackingPhrases(page) {
  const inputs = page.locator(".site-check-visibility-queries input[type='text']");
  await inputs.nth(0).fill(TRACKING_PHRASES[0]);
  await inputs.nth(1).fill(TRACKING_PHRASES[1]);
}

async function runVisibility(page, { onRunning } = {}) {
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url().includes("/api/business-visibility") && r.request().method() === "POST", {
      timeout: 300_000,
    }),
    (async () => {
      await page.getByRole("button", { name: /בדקו את הביטויים|Check these phrases/i }).click();
      if (onRunning) await onRunning();
    })(),
  ]);
  const body = await res.json().catch(() => ({}));
  await page.locator(".site-check-visibility-hero").waitFor({ timeout: 120_000 });
  return body;
}

async function noHorizontalOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
}

async function cardNavigates(page, index, targetId) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator(".site-check-visibility-score-cards button.site-check-score-card").nth(index).click();
  await page.waitForTimeout(700);
  return page.evaluate((id) => {
    const el = document.getElementById(id);
    if (!el) return false;
    const panel = document.getElementById(`${id}-panel`);
    if (!panel) return false;
    const r = el.getBoundingClientRect();
    return r.top >= -2 && r.top < window.innerHeight * 0.6;
  }, targetId);
}

async function documentOrder(page, selectors) {
  return page.evaluate((sels) => {
    const els = sels.map((s) => document.querySelector(s));
    if (els.some((e) => !e)) return `missing:${sels[els.findIndex((e) => !e)]}`;
    for (let i = 1; i < els.length; i += 1) {
      if (!(els[i - 1].compareDocumentPosition(els[i]) & Node.DOCUMENT_POSITION_FOLLOWING)) return `order:${sels[i]}`;
    }
    return "ok";
  }, selectors);
}

async function shootRange(page, fromSel, toSel, file) {
  await clearConsent(page);
  await page.evaluate((a) => document.querySelector(a)?.scrollIntoView({ block: "center" }), fromSel);
  await page.waitForTimeout(300);
  const box = await page.evaluate(
    ([a, b]) => {
      const from = document.querySelector(a);
      const to = document.querySelector(b) ?? from;
      if (!from) return null;
      const r1 = from.getBoundingClientRect();
      const r2 = to.getBoundingClientRect();
      return { top: r1.top + window.scrollY, bottom: r2.bottom + window.scrollY };
    },
    [fromSel, toSel],
  );
  if (!box) throw new Error(`shoot_missing:${fromSel}`);
  await page.screenshot({
    path: join(OUT, file),
    fullPage: true,
    clip: { x: 0, y: Math.max(0, box.top - 12), width: page.viewportSize().width, height: box.bottom - box.top + 24 },
  });
  report.screenshots.push(file);
}

async function shootViewport(page, file) {
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(OUT, file) });
  report.screenshots.push(file);
}

async function popupCount(page) {
  return page.locator("[data-testid='report-email-popup']").count();
}

async function scrollToReportEnd(page) {
  await page.locator(".site-check-report-end").scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector(".site-check-report-end")?.scrollIntoView({ block: "center" }));
}

async function liveReportAsserts(page, viewport, body) {
  assertTrue(
    Array.isArray(body.googleSearch?.rows) && body.googleSearch.rows.every((r) => !("providerTrace" in r)),
    `${viewport}_no_provider_trace_in_api`,
  );
  await new Promise((r) => setTimeout(r, 300));
  const traceLines = serverLog
    .split(/\r?\n/)
    .filter((l) => l.includes("[visibility-provider-trace]") && l.includes(body.checkId));
  assertTrue(traceLines.length >= 3, `${viewport}_trace_logged_by_check_id`, String(traceLines.length));
  const entry = JSON.parse(traceLines[0].slice(traceLines[0].indexOf("{")));
  assertTrue(entry.kind === "phrase", `${viewport}_trace_phrase_kind`);
  assertTrue(entry.trace?.resolveGotoUrls === true, `${viewport}_trace_resolve_goto_flag`);
  const organicTrace = traceLines.filter((l) => l.includes('"kind":"organic_result"'));
  assertTrue(organicTrace.length >= 2, `${viewport}_trace_organic_lines`, String(organicTrace.length));
  assertTrue(Boolean(body.emailSnapshot && body.emailToken), `${viewport}_email_snapshot_signed`);

  const summary = await page.locator(".site-check-report-section--summary").innerText();
  const cards = await page.locator(".site-check-visibility-score-cards").innerText();
  assertTrue((await page.locator(secPanel(SECTION.summary)).count()) === 1, `${viewport}_summary_open_default`);
  assertTrue((await page.locator(secPanel(SECTION.google)).count()) === 0, `${viewport}_google_closed_default`);

  await openReportSection(page, SECTION.google);
  await openReportSection(page, SECTION.googleAi);
  await openReportSection(page, SECTION.openai);
  await openReportSection(page, SECTION.recs);
  const google = await page.locator(secPanel(SECTION.google)).innerText();
  const googleAi = await page.locator(secPanel(SECTION.googleAi)).innerText();
  const ai = await page.locator(secPanel(SECTION.openai)).innerText();

  assertHas(summary, "אקספרס הובלות לדירות", `${viewport}_clean_name`);
  assertNot(summary, "הובלות בירושלים –", `${viewport}_seo_title_in_header`);
  assertHas(summary, "בבדיקה מירושלים, האתר לא נמצא בתוצאות האורגניות שהתקבלו לשלושת הביטויים.", `${viewport}_summary_sentence`);
  const services = await page.locator(".site-check-service-chip").allInnerTexts();
  assertTrue(
    ["הובלות קטנות", "הובלת דירה", "הובלות משרדים", "אריזה ואחסון"].every((s) => services.includes(s)),
    `${viewport}_services_list`,
    JSON.stringify(services),
  );
  assertTrue(!services.some((s) => /2025|אודות|צור קשר|תל אביב|אקספרס/.test(s)), `${viewport}_services_no_noise`, JSON.stringify(services));
  assertHas(summary, "ממצא חיובי", `${viewport}_legend_positive`);
  assertHas(summary, "הזדמנות לשיפור", `${viewport}_legend_opportunity`);
  assertHas(summary, "לא ניתן לאמת", `${viewport}_legend_unverified`);
  assertHas(cards, "0/3", `${viewport}_organic_card_count`);
  assertHas(cards, "האתר צוטט ב־0 מתוך 2", `${viewport}_openai_cited_separate`);
  assertHas(summary, "קבלו את הדוח במייל", `${viewport}_email_cta_button`);

  assertHas(google, "לא נמצא ב־19 תוצאות אורגניות שהתקבלו", `${viewport}_row_depth_19`);
  assertHas(google, "הזדמנות לשיפור", `${viewport}_google_row_badge`);
  assertHas(google, "עברית", `${viewport}_meta_language`);
  assertHas(googleAi, "הוצגה סקירה אחת והאתר לא צוטט בה.", `${viewport}_ai_overview_sentence`);
  assertHas(googleAi, "לא ניתן לאמת", `${viewport}_ai_overview_unverified_badge`);

  const questions = await page.locator(`${secPanel(SECTION.openai)} .site-check-ai-query-text`).allInnerTexts();
  assertTrue(questions.length === 3, `${viewport}_questions_incl_brand`, JSON.stringify(questions));
  assertHas(ai, "העסק הוזכר: לא", `${viewport}_chip_mention_no`);
  assertHas(ai, "כאן שאלנו על העסק לפי שמו. התשובה מוצגת בנפרד.", `${viewport}_brand_note`);

  const firstDetails = page.locator(`${secPanel(SECTION.openai)} details.site-check-ai-details`).first();
  await firstDetails.locator("summary").click();
  await page.waitForTimeout(300);
  const names = await firstDetails.locator(".site-check-ai-entry-name").allInnerTexts();
  assertTrue(names.join("|") === "ניסים זרגרי|הובלות המלך", `${viewport}_business_names_bold`, JSON.stringify(names));
  const entryLinks = await firstDetails.locator(".site-check-ai-entry .site-check-ai-entry-links a").allInnerTexts();
  assertTrue(entryLinks.some((l) => l.includes("ניסים זרגרי · Google Maps")), `${viewport}_entry_source_readable`, JSON.stringify(entryLinks));
  const allLabels = await firstDetails.locator("a").allInnerTexts();
  assertTrue(new Set(allLabels).size === allLabels.length, `${viewport}_links_unique`, JSON.stringify(allLabels));
  assertTrue(!allLabels.some((l) => l.trim() === "google.com"), `${viewport}_no_bare_google_label`);
  assertTrue(await noHorizontalOverflow(page), `${viewport}_no_overflow_after_open`);

  const fullText = await page.locator(".site-check-visibility-stack").innerText();
  for (const [needle, id] of [
    ["**", "bold_md"],
    ["](", "md_link"],
    ["%D7", "encoded_url"],
    ["`", "backtick"],
    ["«", "guillemet"],
  ]) {
    assertNot(fullText, needle, `${viewport}_${id}`);
  }

  const recTitles = await page.locator(".site-check-rec-steps .site-check-finding-headline").allInnerTexts();
  assertTrue(recTitles.length > 0 && new Set(recTitles).size === recTitles.length, `${viewport}_recs_unique`);
  assertHas(await page.locator(".site-check-rec-step--first").innerText(), "הצעד הראשון", `${viewport}_first_step_in_recs`);

  const order = await documentOrder(page, [
    sec(SECTION.summary),
    sec(SECTION.google),
    sec(SECTION.googleAi),
    sec(SECTION.openai),
    sec(SECTION.profiles),
    sec(SECTION.health),
    sec(SECTION.recs),
    ".site-check-offer--in-report",
  ]);
  assertTrue(order === "ok", `${viewport}_section_order`, order);
  const nums = await page.locator(".site-check-report-section-num").allInnerTexts();
  assertTrue(nums.join(",") === "1,2,3,4,5,6,7", `${viewport}_section_numbers`, nums.join(","));

  const offer = await page.locator(".site-check-offer--in-report").innerText();
  assertHas(offer, "רוצים שיותר לקוחות ימצאו את העסק שלכם בגוגל וב־AI?", `${viewport}_consult_title`);
  assertHas(offer, "נעזור לכם להבין את תוצאות הבדיקה, לזהות הזדמנויות לקידום העסק", `${viewport}_consult_body`);
  assertHas(offer, "קבלו ייעוץ והמלצות לקידום העסק", `${viewport}_consult_button`);

  const btnHeights = await page
    .locator(".site-check-visibility-stack .site-check-action-btn")
    .evaluateAll((els) => [...new Set(els.filter((e) => e.offsetParent).map((e) => Math.round(e.getBoundingClientRect().height)))]);
  assertTrue(btnHeights.length <= 1, `${viewport}_uniform_action_buttons`, JSON.stringify(btnHeights));

  assertTrue(await cardNavigates(page, 0, SECTION.google), `${viewport}_card_nav_google`);
  assertTrue(await cardNavigates(page, 1, SECTION.googleAi), `${viewport}_card_nav_google_ai`);
  assertTrue(await cardNavigates(page, 2, SECTION.openai), `${viewport}_card_nav_openai`);
}

function readSent(checkId) {
  const file = join(MAIL, `${checkId}-sent.json`);
  return existsSync(file) ? { file, sent: JSON.parse(readFileSync(file, "utf8")) } : null;
}

async function apiSend(page, base, body, email) {
  return page.evaluate(
    async ([url, payload]) => {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      return { status: res.status, json: await res.json().catch(() => ({})) };
    },
    [`${base}/api/visibility-report-email/`, { snapshot: body.emailSnapshot, token: body.emailToken, email, privacyConsent: true }],
  );
}

async function emailScreens(checkId, browser, devices) {
  for (const who of ["user", "team"]) {
    const url = pathToFileURL(join(MAIL, `${checkId}-${who}.html`)).href;
    for (const [vp, opts] of [
      ["mobile", { ...devices["iPhone 13"] }],
      ["desktop", { viewport: { width: 1280, height: 900 } }],
    ]) {
      if (who === "team" && vp === "mobile") continue;
      const ctx = await browser.newContext(opts);
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: "load" });
      await page.waitForTimeout(800);
      const file = `R3_email_${who}_${vp}.png`;
      await page.screenshot({ path: join(OUT, file), fullPage: true });
      report.screenshots.push(file);
      assertTrue(await noHorizontalOverflow(page), `email_${who}_${vp}_no_overflow`);
      await ctx.close();
    }
  }
}

const { chromium, devices } = await import("playwright");
const browser = await chromium.launch();
let failed = false;

try {
  for (const s of SCENARIOS) {
    current = { asserts: [] };
    report.scenarios[s.id] = current;
    const { child, base } = await startServer(s);
    try {
      if (s.id === "live") {
        // Mobile: waiting indicator, full report asserts, popup timing, inline email send.
        {
          const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
          const page = await ctx.newPage();
          await page.route("**/api/business-visibility**", async (route) => {
            await new Promise((r) => setTimeout(r, 7000));
            await route.continue();
          });
          await runToConfirm(page, base, "he");
          await setJerusalem(page, "he");
          await fillTrackingPhrases(page);
          const body = await runVisibility(page, {
            onRunning: async () => {
              await page.locator("#site-check-visibility-running").waitFor({ timeout: 5000 });
              await page.waitForTimeout(250);
              const runTop = await page.evaluate(() => {
                const el = document.getElementById("site-check-visibility-running");
                if (!el) return -1;
                return el.getBoundingClientRect().top;
              });
              assertTrue(runTop >= -4 && runTop < 400, "scroll_to_running", String(runTop));
              const running = await page.locator(".site-check-running--visibility").innerText();
              assertHas(running, "בין דקה לארבע דקות", "running_eta");
              assertHas(running, "סקירות AI בגוגל", "running_steps");
              await page.waitForTimeout(1200);
              assertTrue(/0:0[1-9]/.test(await page.locator(".site-check-running-elapsed").innerText()), "running_elapsed_timer");
              await shootRange(page, ".site-check-running--visibility", ".site-check-running--visibility", "R3_running_he_mobile.png");
            },
          });
          current.api = { checkId: body.checkId, phrases: body.googlePhrasesChecked };
          let reportTop = -1;
          for (let i = 0; i < 12; i += 1) {
            reportTop = await page.evaluate(() => document.getElementById("site-check-visibility-report")?.getBoundingClientRect().top ?? -1);
            if (reportTop >= -4 && reportTop < 200) break;
            await page.waitForTimeout(250);
          }
          assertTrue(reportTop >= -4 && reportTop < 200, "scroll_to_report_after_run", String(reportTop));
          const shownAt = Date.now();

          await scrollToReportEnd(page);
          await page.waitForTimeout(400);
          assertTrue(Date.now() - shownAt < 4000 && (await popupCount(page)) === 0, "popup_not_before_arm_delay");
          await page.evaluate(() => document.dispatchEvent(new MouseEvent("mouseout", { clientY: 0, bubbles: true })));
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(Math.max(0, 4300 - (Date.now() - shownAt)));
          await page.evaluate(() => document.dispatchEvent(new MouseEvent("mouseout", { clientY: 0, bubbles: true })));
          await page.waitForTimeout(300);
          assertTrue((await popupCount(page)) === 0, "no_exit_intent_on_mobile");

          await liveReportAsserts(page, "mobile", body);
          await shootRange(page, sec(SECTION.summary), sec(SECTION.summary), "R3_live_he_mobile_summary.png");
          await shootRange(
            page,
            `${secPanel(SECTION.openai)} .site-check-ai-query-item`,
            `${secPanel(SECTION.openai)} .site-check-ai-query-item`,
            "R3_live_he_mobile_ai_detail.png",
          );
          await openReportSection(page, SECTION.health);
          await shootRange(page, sec(SECTION.health), sec(SECTION.recs), "R3_live_he_mobile_health_recs.png");
          await shootRange(page, ".site-check-offer--in-report", ".site-check-offer--in-report", "R3_consult_form_he_mobile.png");

          await page.evaluate(() => window.scrollTo(0, 0));
          await scrollToReportEnd(page);
          await page.locator("[data-testid='report-email-popup']").waitFor({ timeout: 3000 });
          ok("popup_on_report_end");
          await shootViewport(page, "R3_email_popup_mobile.png");
          await page.locator(".site-check-email-popup-close").click();
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(300);
          await scrollToReportEnd(page);
          await page.waitForTimeout(800);
          assertTrue((await popupCount(page)) === 0, "popup_once_per_report");

          await page.locator(".site-check-email-cta-btn").click();
          const form = page.locator(".site-check-email-cta form");
          await form.locator("button[type='submit']").click();
          assertTrue(!readSent(body.checkId), "email_requires_valid_fields");
          await form.locator("input[name='email']").fill("qa-owner@example.com");
          await form.locator("input[name='name']").fill("בודק QA");
          await form.locator("input[name='privacyConsent']").check();
          const [sendRes] = await Promise.all([
            page.waitForResponse((r) => r.url().includes("/api/visibility-report-email") && r.request().method() === "POST"),
            form.locator("button[type='submit']").click(),
          ]);
          assertTrue(sendRes.status() === 200, "email_send_200", String(sendRes.status()));
          await page.locator(".site-check-email-sent").first().waitFor({ timeout: 5000 });
          assertHas(await page.locator(".site-check-email-cta").innerText(), "הדוח בדרך לתיבת המייל שלכם", "email_confirmation_shown");
          await shootRange(page, ".site-check-email-cta", ".site-check-email-cta", "R3_email_sent_mobile.png");

          const first = readSent(body.checkId);
          assertTrue(Boolean(first), "email_mock_written");
          assertTrue(
            first.sent.length === 2 && first.sent[0].to[0] === "qa-owner@example.com" && first.sent[1].to[0] === "info@adwrks.co.il",
            "email_both_recipients",
            JSON.stringify(first.sent),
          );
          assertTrue(first.sent[1].reply_to === "qa-owner@example.com" && first.sent[1].subject.includes("qa-owner@example.com"), "email_team_has_requester");
          const userHtml = readFileSync(join(MAIL, `${body.checkId}-user.html`), "utf8");
          const teamHtml = readFileSync(join(MAIL, `${body.checkId}-team.html`), "utf8");
          for (const [needle, id] of [
            ["logo-black-trans.png", "logo"],
            ["אקספרס הובלות לדירות", "business"],
            ["נבדק:", "date"],
            [TRACKING_PHRASES[0], "phrase"],
            ["תוצאות אורגניות בגוגל", "organic_section"],
            ["סקירות AI בגוגל", "ai_overview_section"],
            ["<strong>ניסים זרגרי</strong>", "ai_business_bold"],
            ["Google Maps", "sources"],
            ["הזדמנויות לשיפור", "recommendations"],
          ]) {
            assertHas(userHtml, needle, `email_user_${id}`);
          }
          assertNot(userHtml, "qa-owner@example.com", "email_user_without_requester_block");
          assertHas(teamHtml, "בודק QA", "email_team_requester_name");
          assertHas(teamHtml, body.checkId, "email_team_report_id");

          const mtime = statSync(first.file).mtimeMs;
          const again = await apiSend(page, base, body, "qa-owner@example.com");
          assertTrue(again.status === 200 && again.json.alreadySent === true, "email_duplicate_same_browser", JSON.stringify(again));
          const ctx2 = await browser.newContext();
          const page2 = await ctx2.newPage();
          await page2.goto(`${base}/`, { waitUntil: "domcontentloaded" });
          const other = await apiSend(page2, base, body, "someone-else@example.com");
          assertTrue(other.json.alreadySent === true, "email_duplicate_other_browser", JSON.stringify(other));
          const tampered = await apiSend(page2, base, { ...body, emailSnapshot: { ...body.emailSnapshot, summary: "spam" } }, "x@example.com");
          assertTrue(tampered.status === 400 && tampered.json.message === "invalid_report", "email_rejects_edited_report");
          await ctx2.close();
          assertTrue(statSync(first.file).mtimeMs === mtime, "email_not_resent");
          await emailScreens(body.checkId, browser, devices);
          await ctx.close();
        }

        // Desktop: report asserts, exit-intent popup, popup send.
        {
          const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: "he-IL" });
          const page = await ctx.newPage();
          await runToConfirm(page, base, "he");
          await setJerusalem(page, "he");
          await fillTrackingPhrases(page);
          const body = await runVisibility(page);
          await liveReportAsserts(page, "desktop", body);
          await shootRange(page, sec(SECTION.summary), sec(SECTION.summary), "R3_live_he_desktop_summary.png");
          await shootRange(page, sec(SECTION.google), sec(SECTION.openai), "R3_live_he_desktop_google_ai.png");
          await page.evaluate(() => window.scrollTo(0, 400));
          await page.waitForTimeout(4300);
          await page.mouse.move(600, 300);
          await page.evaluate(() => document.dispatchEvent(new MouseEvent("mouseout", { clientY: 0, bubbles: true })));
          await page.locator("[data-testid='report-email-popup']").waitFor({ timeout: 3000 });
          ok("popup_exit_intent_desktop");
          await shootViewport(page, "R3_email_popup_desktop.png");
          const pop = page.locator("[data-testid='report-email-popup'] form");
          await pop.locator("input[name='email']").fill("qa-desktop@example.com");
          await pop.locator("input[name='privacyConsent']").check();
          await Promise.all([
            page.waitForResponse((r) => r.url().includes("/api/visibility-report-email")),
            pop.locator("button[type='submit']").click(),
          ]);
          await page.locator("[data-testid='report-email-popup'] .site-check-email-sent").waitFor({ timeout: 5000 });
          assertHas(await page.locator(".site-check-email-cta").innerText(), "הדוח בדרך", "popup_send_updates_cta");
          assertTrue(readSent(body.checkId)?.sent.length === 2, "popup_send_both_recipients");
          await ctx.close();
        }

        // English copy.
        {
          const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "en-US" });
          const page = await ctx.newPage();
          await runToConfirm(page, base, "en");
          await setJerusalem(page, "en");
          await runVisibility(page);
          const summary = await page.locator(".site-check-report-section--summary").innerText();
          assertHas(summary, "Get the report by email", "en_email_button");
          assertHas(summary, "Not verifiable", "en_legend");
          const offer = await page.locator(".site-check-offer--in-report").innerText();
          assertHas(offer, "Want more customers to find your business on Google and AI?", "en_consult_title");
          assertHas(offer, "Get advice and recommendations for your business", "en_consult_button");
          await shootRange(page, ".site-check-report-section--summary", ".site-check-report-section--summary", "R3_live_en_mobile_summary.png");
          await ctx.close();
        }

        // Quota used up: manual-check route stays.
        {
          const qctx = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
          const qpage = await qctx.newPage();
          await qpage.route("**/api/business-visibility**", (route) =>
            route.fulfill({ status: 429, contentType: "application/json", body: JSON.stringify({ ok: false, message: "daily_limit" }) }),
          );
          await runToConfirm(qpage, base, "he");
          await qpage.getByRole("button", { name: /בדקו את הביטויים/ }).click();
          await qpage.waitForTimeout(800);
          const manual = qpage.locator("button").filter({ hasText: /בדיקה ידנית/ });
          assertTrue((await manual.count()) > 0, "quota_manual_button");
          await manual.first().click();
          await qpage.waitForTimeout(500);
          assertHas(await qpage.locator(".site-check-offer").first().innerText(), "שלחו בקשה לבדיקה ידנית", "quota_manual_form");
          await qctx.close();
        }
      } else if (s.id === "goto") {
        const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
        const page = await ctx.newPage();
        await runToConfirm(page, base, "he");
        await setJerusalem(page, "he");
        const body = await runVisibility(page);
        const states = body.googleSearch.rows.map((r) => (r.organicPosition != null ? "found" : r.organicUnverified ? "unverified" : "not_found"));
        assertTrue(states.join(",") === "found,unverified,not_found", "goto_row_states", states.join(","));
        await openReportSection(page, SECTION.google);
        await openReportSection(page, SECTION.googleAi);
        const google = await page.locator(secPanel(SECTION.google)).innerText();
        assertHas(google, "נמצא במקום 4", "goto_resolved_redirect_found");
        assertHas(google, "לא ניתן היה לאמת — 2 תוצאות הגיעו כקישורי הפניה שלא ניתן לזהות את יעדם", "goto_unverified_row");
        const summary = await page.locator(".site-check-visibility-hero-summary").innerText();
        assertHas(summary, "האתר נמצא ב־1 מתוך 2 ביטויים", "goto_headline_counts_exclude_unverified");
        assertHas(summary, "לא ניתן היה לאמת את המיקום", "goto_headline_mentions_unverified");
        assertHas(await page.locator(".site-check-visibility-score-cards").innerText(), "1/2", "goto_card_count");
        assertHas(await page.locator(secPanel(SECTION.googleAi)).innerText(), "לא ניתן לאמת", "goto_ai_overview_unverified");
        const traceLines = serverLog.split(/\r?\n/).filter((l) => l.includes("[visibility-provider-trace]") && l.includes(body.checkId));
        const phraseLines = traceLines.filter((l) => l.includes('"kind":"phrase"'));
        const second = JSON.parse(phraseLines[1].slice(phraseLines[1].indexOf("{")));
        const unresolvedOrganic = traceLines
          .filter((l) => l.includes('"kind":"organic_result"'))
          .map((l) => JSON.parse(l.slice(l.indexOf("{"))))
          .filter((row) => row.unresolved).length;
        assertTrue(second.reported.organicUnverified === true && unresolvedOrganic >= 2, "goto_trace_marks_unresolved");
        await shootRange(page, sec(SECTION.google), sec(SECTION.googleAi), "R3_goto_he_mobile_google.png");
        await ctx.close();
      } else {
        const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
        const page = await ctx.newPage();
        await runToConfirm(page, base, "he");
        await setJerusalem(page, "he");
        await runVisibility(page);
        const hero = await page.locator(".site-check-visibility-hero").innerText();
        const cards = await page.locator(".site-check-visibility-score-cards").innerText();
        if (s.id === "positive") {
          assertHas(hero, "האתר נמצא בתוצאות האורגניות לכל שלושת הביטויים — הגבוה ביותר במקום 4.", "positive_summary");
          assertHas(cards, "3/3", "positive_organic_card");
          assertHas(cards, "ממצא חיובי", "positive_badge");
        } else {
          assertHas(hero, "האתר נמצא בתוצאות האורגניות לשני הביטויים — הגבוה ביותר במקום 4. עבור ביטוי אחד לא התקבלה תוצאה מהספק.", "partial_summary");
          assertHas(cards, "2/2", "partial_organic_card");
          assertHas(await page.locator(".site-check-partial-missing").innerText(), "לא התקבלה תוצאה מהספק", "partial_missing_list");
        }
        await shootRange(page, sec(SECTION.summary), sec(SECTION.summary), `R3_${s.id}_he_mobile_summary.png`);
        await ctx.close();
      }
    } finally {
      stopServer(child);
    }
  }
  console.log("OK");
} catch (e) {
  failed = true;
  if (current) current.error = String(e);
  console.error(e);
} finally {
  writeFileSync(join(OUT, "R3_QA_REPORT.json"), JSON.stringify(report, null, 2));
  for (const [id, s] of Object.entries(report.scenarios)) console.log(id, s.asserts.length, "asserts", s.error ?? "");
  await browser.close();
  if (failed) process.exit(1);
}
