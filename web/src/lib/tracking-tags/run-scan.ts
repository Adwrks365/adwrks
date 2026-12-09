import { fetchPublicHtml } from "@/lib/site-check/fetch-page";
import { normalizePageSpeedTargetUrl } from "@/lib/pagespeed/validate-url";
import { analyzeTrackingTagsHtml } from "./detect";
import { fetchSameOriginScriptCorpus } from "./fetch-script-corpus";
import type { TrackingTagsScanResult } from "./types";
import { WAVE2_SCAN_LIMITS } from "@/lib/public-scan/limits";
import { TAG_SCRIPT_SCAN } from "./scan-budget";

const LIMITATIONS_HE = [
  "הבדיקה סטטית על HTML שנטען בבקשת HTTP — בלי הרצת JavaScript בדפדפן.",
  "תגים שנטענים אחרי הסכמת עוגיות, דרך GTM או Server-Side עלולים לא להופיע.",
  "«לא זוהה» אינו אומר שהמערכת לא מותקנת — רק שלא נמצאה בקוד שנסרק.",
  "זיהוי אינו אומר שהמרות נמדדות או שהתג פעיל בחשבון המודעות.",
];

const LIMITATIONS_EN = [
  "Static check on HTML from an HTTP fetch — no browser JavaScript execution.",
  "Tags loaded after consent, via GTM, or server-side may be missing from results.",
  "“Not found” does not mean the tool is absent — only that it was not in scanned HTML.",
  "Detection does not prove conversions fire or that ad accounts are linked correctly.",
];

export async function runTrackingTagsScan(inputUrl: string): Promise<TrackingTagsScanResult> {
  const normalized = normalizePageSpeedTargetUrl(inputUrl);
  if (!normalized) {
    return { ok: false, reason: "invalid_url" };
  }

  const started = Date.now();
  const deadline = started + WAVE2_SCAN_LIMITS.scanBudgetMs;
  const fetched = await fetchPublicHtml(normalized);
  if (!fetched.ok) {
    return {
      ok: false,
      reason: fetched.reason,
      normalizedUrl: normalized,
      finalUrl: fetched.url,
      httpStatus: fetched.httpStatus,
    };
  }

  if (Date.now() > deadline) {
    return { ok: false, reason: "timeout", normalizedUrl: normalized, finalUrl: fetched.url };
  }

  const { corpus, fetchesUsed, corpusBytes, scriptsFetched } = await fetchSameOriginScriptCorpus(
    fetched.html,
    fetched.url,
    {
      maxFetches: TAG_SCRIPT_SCAN.maxTotalFetches,
      fetchesUsed: 1,
      deadlineMs: deadline,
    },
  );
  const systems = analyzeTrackingTagsHtml(fetched.html, corpus);
  const summaryDetected = systems.filter((s) => s.status === "detected").length;
  const summaryPartial = systems.filter((s) => s.status === "partial").length;
  const summaryUnverified = systems.filter((s) => s.status === "unverified").length;
  const summaryNotInScan = systems.filter((s) => s.status === "not_found").length;
  const limitationsHe = [...LIMITATIONS_HE];
  const limitationsEn = [...LIMITATIONS_EN];
  const durationMs = Date.now() - started;
  if (scriptsFetched > 0) {
    limitationsHe.push(
      `נמשכו ${scriptsFetched} קבצי JavaScript מאותו דומיין (עד ${TAG_SCRIPT_SCAN.maxScripts}, ${Math.round(corpusBytes / 1024)}KB, ${durationMs}ms) — ללא הרצת קוד.`,
    );
    limitationsEn.push(
      `Fetched ${scriptsFetched} same-origin JS file(s) (max ${TAG_SCRIPT_SCAN.maxScripts}, ${Math.round(corpusBytes / 1024)}KB, ${durationMs}ms) — not executed.`,
    );
  }

  return {
    ok: true,
    inputUrl,
    normalizedUrl: normalized,
    finalUrl: fetched.url,
    scannedPages: 1,
    systems,
    summaryDetected,
    summaryPartial,
    summaryUnverified,
    summaryNotInScan,
    limitationsHe,
    limitationsEn,
  };
}