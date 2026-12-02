import { isGoogleMapsProfileUrl } from "../site-check/google-maps-profile";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import type { BusinessModel, PublicProfileFinding } from "./types";
import type { BusinessVisibilityLocale } from "./types";

type LinkHit = { platform: string; url: string };

const PLATFORM_RULES: { platform: string; test: (href: string) => boolean }[] = [
  {
    platform: "Google Maps",
    test: (href) => {
      try {
        return isGoogleMapsProfileUrl(new URL(href));
      } catch {
        return false;
      }
    },
  },
  { platform: "Facebook", test: (h) => /facebook\.com\//i.test(h) },
  { platform: "Instagram", test: (h) => /instagram\.com\//i.test(h) },
  { platform: "LinkedIn", test: (h) => /linkedin\.com\/(company|showcase)\//i.test(h) },
  { platform: "YouTube", test: (h) => /youtube\.com\/(channel|c|@)/i.test(h) },
  { platform: "G2", test: (h) => /g2\.com\/products\//i.test(h) },
];

function domainMatchesProfile(href: string, domain: string): boolean {
  try {
    const page = new URL(href);
    const host = page.hostname;
    if (/linkedin|facebook|instagram|g2|google|youtube/i.test(host)) return true;
    return host.replace(/^www\./, "").includes(domain.replace(/^www\./, ""));
  } catch {
    return false;
  }
}

export function discoverPublicProfiles(input: {
  locale: BusinessVisibilityLocale;
  domain: string;
  businessModel: BusinessModel;
  pages: readonly AnalyzablePage[];
}): PublicProfileFinding[] {
  const hits: LinkHit[] = [];
  for (const page of input.pages) {
    for (const link of [...page.parsed.navLinks, ...page.parsed.links]) {
      for (const rule of PLATFORM_RULES) {
        if (rule.test(link.href)) {
          hits.push({ platform: rule.platform, url: link.href });
        }
      }
    }
  }

  const expected =
    input.businessModel === "local"
      ? ["Google Maps", "Facebook", "Instagram"]
      : input.businessModel === "saas"
        ? ["LinkedIn", "G2"]
        : input.businessModel === "store"
          ? ["Facebook", "Instagram"]
          : ["Google Maps", "LinkedIn", "Facebook"];

  const findings: PublicProfileFinding[] = [];
  for (const platform of new Set([...expected, ...hits.map((hit) => hit.platform)])) {
    const match = hits.find((h) => h.platform === platform);
    if (!match) {
      findings.push({
        platform,
        url: null,
        status: "not_found",
        evidence:
          input.locale === "en"
            ? "No link to this profile was found on the pages checked."
            : "לא נמצא קישור לפרופיל בעמודים שנבדקו.",
      });
      continue;
    }
    const verified = platform === "Google Maps" || domainMatchesProfile(match.url, input.domain);
    findings.push({
      platform,
      url: match.url,
      status: verified ? "verified" : "needs_verification",
      evidence:
        input.locale === "en"
          ? "Linked from the business website."
          : "מקושר מהאתר של העסק.",
    });
  }

  return findings;
}