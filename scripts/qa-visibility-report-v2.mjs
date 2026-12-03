/**
 * Visibility report v2 acceptance — mock data only (no paid checks, no leads).
 *
 * Requires a production build in web/ (`npm run build`). For each scenario this starts
 * `next start` with its own demo env, runs the site check for express-hovalot.co.il,
 * and asserts on the report. Screenshots go to migration-audit/site-check/.
 *
 *   node scripts/qa-visibility-report-v2.mjs
 */
import { spawn, execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WEB = join(ROOT, "web");
const OUT = join(ROOT, "migration-audit/site-check");
mkdirSync(OUT, { recursive: true });

const EXPRESS = "https://express-hovalot.co.il/";
const TRACKING_PHRASES = ["שירותי הובלה בירושלים", "חברת הובלות בירושלים"];
const BASE_ENV = {
  BUSINESS_VISIBILITY_AI_PROVIDER: "mock",
  SEARCH_VISIBILITY_PROVIDER: "mock",
  SEARCH_VISIBILITY_DAILY_LIMIT: "20",
  SITE_CHECK_USAGE_SECRET: "qa-local-only",
};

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

const report = { at: new Date().toISOString(), scenarios: {} };
let current = null;
let serverLog = "";

function ok(id) {
  current.asserts.push(id);
}
function assertHas(text, needle, id) {
  if (!text.includes(needle)) throw new Error(`assert_${id}: missing «${needle}»`);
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
  const area = page.locator(".site-check-profile-grid label").filter({ hasText: /אזור פעילות העסק|Business activity area/ }).locator("input");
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

async function runVisibility(page) {
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url().includes("/api/business-visibility") && r.request().method() === "POST", {
      timeout: 120_000,
    }),
    page.getByRole("button", { name: /בדקו את הביטויים|Check these phrases/i }).click(),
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
  await page.locator(".site-check-visibility-score-cards a").nth(index).click();
  await page.waitForTimeout(700);
  return page.evaluate((id) => {
    const el = document.getElementById(id);
    if (!el) return false;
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

async function liveHebrew(page, viewport, base) {
  await runToConfirm(page, base, "he");
  await setJerusalem(page, "he");
  await fillTrackingPhrases(page);
  const body = await runVisibility(page);
  current.api = {
    checkId: body.checkId,
    phrases: body.googlePhrasesChecked,
    questions: body.aiQueries?.map((q) => q.query),
  };
  assertTrue(
    Array.isArray(body.googleSearch?.rows) && body.googleSearch.rows.every((r) => !("providerTrace" in r)),
    `${viewport}_no_provider_trace_in_api`,
  );
  await new Promise((r) => setTimeout(r, 300));
  const traceLines = serverLog
    .split(/\r?\n/)
    .filter((l) => l.includes("[visibility-provider-trace]") && l.includes(body.checkId));
  assertTrue(traceLines.length === 3, `${viewport}_trace_logged_by_check_id`, String(traceLines.length));
  const entry = JSON.parse(traceLines[0].slice(traceLines[0].indexOf("{")));
  assertTrue(
    entry.trace?.taskId === "demo-1" && entry.providerLocationCode > 0 && entry.trace.topOrganic.length > 0,
    `${viewport}_trace_has_search_details_and_positions`,
  );

  const hero = await page.locator(".site-check-visibility-hero").innerText();
  const stack = await page.locator(".site-check-visibility-stack").innerText();
  const cards = await page.locator(".site-check-visibility-score-cards").innerText();
  const google = await page.locator(".site-check-google-visibility").innerText();
  const ai = await page.locator(".site-check-visibility-ai").innerText();
  const brand = await page.locator(".site-check-visibility-ai-brand").innerText();

  assertHas(hero, "אקספרס הובלות לדירות", `${viewport}_clean_name`);
  assertNot(hero, "הובלות בירושלים –", `${viewport}_seo_title_in_header`);
  assertHas(hero, "בבדיקה מירושלים, האתר לא נמצא בתוצאות האורגניות שהתקבלו לשלושת הביטויים.", `${viewport}_summary_sentence`);
  assertHas(hero, "תקינות האתר", `${viewport}_health_ring_label`);
  assertHas(
    cards,
    "הוצגה סקירה אחת והאתר לא צוטט בה. בביטוי נוסף לא הוצגה סקירה, ובביטוי אחד לא ניתן היה לאמת.",
    `${viewport}_ai_overview_sentence`,
  );
  assertHas(cards, "0/3", `${viewport}_organic_card_count`);
  assertHas(cards, "האתר צוטט ב־0 מתוך 2", `${viewport}_openai_cited_separate`);
  assertHas(
    await page.locator(".site-check-first-step").innerText(),
    "כדאי להשוות את תוצאות הבדיקה מול מעקב הדירוגים באותו מיקום ומכשיר, ואז לבדוק איזה עמוד מתאים לביטוי.",
    `${viewport}_first_step`,
  );
  assertHas(google, "לא נמצא ב־19 תוצאות אורגניות שהתקבלו", `${viewport}_row_depth_19`);
  assertHas(google, "לא נמצא ב־20 תוצאות אורגניות שהתקבלו", `${viewport}_row_depth_20`);
  assertHas(google, "עברית", `${viewport}_meta_language`);
  assertHas(google, "מובייל", `${viewport}_meta_device`);
  assertHas(google, "מועד בדיקה", `${viewport}_meta_time`);
  assertTrue((await page.locator(".site-check-google-insight").count()) === 0, `${viewport}_no_duplicate_google_paragraph`);

  const questions = await page.locator(".site-check-visibility-ai .site-check-ai-query-item > p[dir='auto'] strong").allInnerTexts();
  assertTrue(questions.length === 2, `${viewport}_two_questions`, JSON.stringify(questions));
  const norm = (q) => q.replace(/איזה/g, "אילו").replace(/[?\s]+/g, " ").trim();
  assertTrue(norm(questions[0]) !== norm(questions[1]), `${viewport}_distinct_questions`);
  for (const q of questions) assertTrue(!q.includes("אקספרס"), `${viewport}_question_no_brand`, q);
  assertNot(ai, "אחרי שהשם", `${viewport}_after_name_text`);
  assertHas(ai, "העסק הוזכר: לא", `${viewport}_chip_mention_no`);
  assertHas(ai, "העסק הוזכר: כן", `${viewport}_chip_mention_yes`);
  assertHas(ai, "האתר צוטט: לא", `${viewport}_chip_cited_no`);
  assertHas(brand, "כאן שאלנו על העסק לפי שמו. התשובה מוצגת בנפרד.", `${viewport}_brand_note`);
  assertHas(brand, "לא ניתן היה לאמת", `${viewport}_brand_unverified`);

  const firstDetails = page.locator(".site-check-visibility-ai details.site-check-ai-details").first();
  await firstDetails.locator("summary").click();
  await page.waitForTimeout(300);
  const detailText = await firstDetails.innerText();
  assertTrue((await firstDetails.locator(".site-check-ai-detail-body ol li").count()) === 2, `${viewport}_list_rendered_clean`);
  assertHas(detailText, "קישורי מפות שהופיעו בתשובת המודל", `${viewport}_maps_group`);
  const labels = await firstDetails.locator(".site-check-ai-citations a").allInnerTexts();
  assertTrue(labels.filter((l) => l.includes("ניסים זרגרי · Google Maps")).length === 1, `${viewport}_maps_label_by_destination`, JSON.stringify(labels));
  assertTrue(labels.filter((l) => l.includes("חיפוש בגוגל")).length === 1, `${viewport}_google_search_collapsed`);
  assertTrue(new Set(labels).size === labels.length, `${viewport}_labels_unique`, JSON.stringify(labels));
  assertTrue(!labels.some((l) => l.trim() === "google.com"), `${viewport}_no_bare_google_label`);
  assertTrue(await noHorizontalOverflow(page), `${viewport}_no_overflow_after_open`);

  const fullText = await page.locator(".site-check-visibility-stack").innerText();
  for (const [needle, id] of [
    ["**", "bold_md"],
    ["__", "underscore_md"],
    ["](", "md_link"],
    ["[", "bracket"],
    ["%D7", "encoded_url"],
    ["http", "raw_url"],
    ["`", "backtick"],
    ["«", "guillemet"],
    ["בדיקות בתשלום", "paid_counter"],
    ["לחזק עמוד שירות", "generic_strengthen"],
    ["דירוג כרטיס העסק במפות", "implied_maps_rank"],
  ]) {
    assertNot(fullText, needle, `${viewport}_${id}`);
  }
  assertHas(stack, "דירוג במפות לא נמדד בבדיקה זו.", `${viewport}_maps_rank_not_measured`);

  const recTitles = await page.locator(".site-check-first-step h3, .site-check-rec-steps .site-check-finding-headline").allInnerTexts();
  assertTrue(new Set(recTitles).size === recTitles.length, `${viewport}_recs_unique`);
  const actions = await page.locator(".site-check-first-step-action, .site-check-rec-steps li > p:nth-child(3)").allInnerTexts();
  assertTrue(new Set(actions).size === actions.length, `${viewport}_actions_unique`, JSON.stringify(actions));

  const order = await documentOrder(page, [
    ".site-check-visibility-hero",
    ".site-check-visibility-score-cards",
    ".site-check-first-step",
    ".site-check-google-visibility",
    ".site-check-visibility-ai",
    ".site-check-profiles",
    ".site-check-what-checked",
    ".site-check-offer--in-report",
  ]);
  assertTrue(order === "ok", `${viewport}_section_order`, order);

  assertTrue(await cardNavigates(page, 0, "site-check-google-title"), `${viewport}_card_nav_google`);
  assertTrue(await cardNavigates(page, 1, "site-check-google-ai"), `${viewport}_card_nav_google_ai`);
  assertTrue(await cardNavigates(page, 2, "site-check-ai-title"), `${viewport}_card_nav_openai`);
}

/** Full-page clip between two elements, in page coordinates (sticky header and banners excluded). */
async function shootRange(page, fromSel, toSel, file) {
  await clearConsent(page);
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
  if (!box) return;
  await page.screenshot({
    path: join(OUT, file),
    fullPage: true,
    clip: { x: 0, y: Math.max(0, box.top - 12), width: page.viewportSize().width, height: box.bottom - box.top + 24 },
  });
}

async function shoot(page, name) {
  await shootRange(page, ".site-check-visibility-hero", ".site-check-first-step", `${name}_header.png`);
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
        for (const [viewport, opts] of [
          ["mobile", { ...devices["iPhone 13"] }],
          ["desktop", { viewport: { width: 1366, height: 900 } }],
        ]) {
          const ctx = await browser.newContext({ ...opts, locale: "he-IL" });
          const page = await ctx.newPage();
          await liveHebrew(page, viewport, base);
          await shoot(page, `PR40_live_he_${viewport}`);
          await shootRange(
            page,
            ".site-check-visibility-ai .site-check-ai-query-item",
            ".site-check-visibility-ai .site-check-ai-query-item",
            `PR40_live_he_${viewport}_ai_detail.png`,
          );
          await ctx.close();
        }

        const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "en-US" });
        const page = await ctx.newPage();
        await runToConfirm(page, base, "en");
        await setJerusalem(page, "en");
        await runVisibility(page);
        const hero = await page.locator(".site-check-visibility-hero").innerText();
        assertHas(hero, "Visibility report", "en_kicker");
        assertTrue(/Searching from .+, the site was not found in the organic results returned for all 3 phrases\./.test(hero) ||
          /Searching from .+, the site was not found in the organic results returned for/.test(hero), "en_summary", hero);
        assertHas(await page.locator(".site-check-visibility-score-cards").innerText(), "One AI overview appeared and did not cite the site.", "en_ai_overview_sentence");
        await page.locator(".site-check-visibility-ai details summary").first().click();
        assertTrue(await noHorizontalOverflow(page), "en_no_overflow_after_open");
        assertHas(await page.locator(".site-check-visibility-ai").innerText(), "Map links that appeared in the model's answer", "en_maps_group");
        await shoot(page, "PR40_live_en_mobile");
        await ctx.close();

        const qctx = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
        const qpage = await qctx.newPage();
        await qpage.route("**/api/business-visibility**", (route) =>
          route.fulfill({ status: 429, contentType: "application/json", body: JSON.stringify({ ok: false, message: "daily_limit" }) }),
        );
        await runToConfirm(qpage, base, "he");
        await qpage.getByRole("button", { name: /בדקו את הביטויים/ }).click();
        await qpage.waitForTimeout(800);
        const manual = qpage.locator(".site-check-visibility-btn, button").filter({ hasText: /בדיקה ידנית|ידני/ });
        assertTrue((await manual.count()) > 0, "quota_manual_button");
        assertTrue((await qpage.locator("#site-check-results form").count()) > 0, "quota_form_available");
        await qctx.close();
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
          assertHas(cards, "הוצגו 2 סקירות והאתר צוטט ב־1 מהן.", "positive_ai_overview_sentence");
        } else {
          assertHas(hero, "האתר נמצא בתוצאות האורגניות לשני הביטויים — הגבוה ביותר במקום 4. עבור ביטוי אחד לא התקבלה תוצאה מהספק.", "partial_summary");
          assertHas(cards, "2/2", "partial_organic_card");
          assertHas(cards, "לא התקבלה תוצאה מהספק", "partial_ai_overview_missing");
          assertHas(await page.locator(".site-check-partial-missing").innerText(), "לא התקבלה תוצאה מהספק", "partial_missing_list");
        }
        await shoot(page, `PR40_${s.id}_he_mobile`);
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
  writeFileSync(join(OUT, "PR40_QA_REPORT.json"), JSON.stringify(report, null, 2));
  for (const [id, s] of Object.entries(report.scenarios)) console.log(id, s.asserts.length, "asserts", s.error ?? "");
  await browser.close();
  if (failed) process.exit(1);
}
