/**
 * Representative Lighthouse sample (desktop + mobile) via PageSpeed Insights API (no API key = rate limits).
 * Falls back to reporting skip if API fails.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.QA_BASE_URL ?? "http://localhost:3456";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/nationwide-lighthouse");

const PAGES = [
  { label: "he-city-akko", path: "/%D7%A1%D7%95%D7%9B%D7%A0%D7%95%D7%AA-%D7%A9%D7%99%D7%95%D7%95%D7%A7-%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C%D7%99-%D7%91%D7%A2%D7%9B%D7%95/" },
  { label: "he-city-beer-sheva", path: "/%D7%A1%D7%95%D7%9B%D7%A0%D7%95%D7%AA-%D7%A9%D7%99%D7%95%D7%95%D7%A7-%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C%D7%99-%D7%91%D7%91%D7%90%D7%A8-%D7%A9%D7%91%D7%A2/" },
  { label: "en-city-akko", path: "/en/digital-marketing-akko/" },
  { label: "en-city-haifa", path: "/en/digital-marketing-haifa/" },
  { label: "en-city-tel-aviv", path: "/en/digital-marketing-tel-aviv/" },
  { label: "en-region-north", path: "/en/digital-marketing-north/" },
  { label: "en-region-jerusalem-area", path: "/en/digital-marketing-jerusalem-area/" },
  { label: "hub-he", path: "/%D7%90%D7%96%D7%95%D7%A8%D7%99-%D7%A4%D7%A2%D7%99%D7%9C%D7%95%D7%AA/" },
  { label: "hub-en", path: "/en/service-areas/" },
  { label: "regression-tel-aviv-he", path: "/%D7%A1%D7%95%D7%9B%D7%A0%D7%95%D7%AA-%D7%A9%D7%99%D7%95%D7%95%D7%A7-%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C%D7%99-%D7%91%D7%AA%D7%9C-%D7%90%D7%91%D7%99%D7%91/" },
];

async function runPsi(url, strategy) {
  const api = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=${strategy}&category=performance&category=accessibility&category=best-practices&category=seo`;
  const res = await fetch(api);
  if (!res.ok) return { error: res.status };
  const data = await res.json();
  const cats = data.lighthouseResult?.categories ?? {};
  const audits = data.lighthouseResult?.audits ?? {};
  return {
    performance: Math.round((cats.performance?.score ?? 0) * 100),
    accessibility: Math.round((cats.accessibility?.score ?? 0) * 100),
    bestPractices: Math.round((cats["best-practices"]?.score ?? 0) * 100),
    seo: Math.round((cats.seo?.score ?? 0) * 100),
    lcp: audits["largest-contentful-paint"]?.displayValue,
    cls: audits["cumulative-layout-shift"]?.displayValue,
    tbt: audits["total-blocking-time"]?.displayValue,
  };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const report = { base: BASE, note: "PSI only works on publicly reachable URLs", results: {}, failures: [] };
  const publicBase = BASE.includes("localhost") ? null : BASE;

  for (const p of PAGES) {
    for (const strategy of ["mobile", "desktop"]) {
      const key = `${p.label}-${strategy}`;
      if (!publicBase) {
        report.results[key] = { skipped: "localhost — run post-deploy against adwrks.co.il" };
        continue;
      }
      const url = `${publicBase}${p.path}`;
      try {
        report.results[key] = await runPsi(url, strategy);
        await new Promise((r) => setTimeout(r, 2500));
      } catch (e) {
        report.results[key] = { error: String(e) };
        report.failures.push(key);
      }
    }
  }

  writeFileSync(join(OUT, "sample.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

main();