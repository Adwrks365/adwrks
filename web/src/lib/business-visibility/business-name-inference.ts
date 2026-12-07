import type { AnalyzablePage } from "@/lib/site-check/findings";
import { businessNameFromPageTitle, metaContentFromHtml } from "./business-name-from-title";
import { cleanBusinessName, stripVisualMarks } from "./clean-business-name";
import { isGenericBusinessName, looksLikeServiceFragment } from "./business-name-quality";
import { extractJsonLdObjects, nodeTypes } from "./json-ld";
import { looksLikeServiceOrSeoHeadline } from "./business-name-headline";
import { isNavigationLabel } from "./service-candidates";

function pushCandidate(
  raw: string | null | undefined,
  score: number,
  out: { name: string; score: number }[],
): void {
  const cleaned = cleanBusinessName(stripVisualMarks(raw ?? ""));
  if (!cleaned || cleaned.length < 2) return;
  if (looksLikeServiceOrSeoHeadline(cleaned)) return;
  if (isGenericBusinessName(cleaned, [])) return;
  if (isNavigationLabel(cleaned)) return;
  if (looksLikeServiceFragment(cleaned)) return;
  const key = cleaned.toLowerCase();
  const existing = out.find((c) => c.name.toLowerCase() === key);
  if (existing) {
    existing.score = Math.max(existing.score, score);
    return;
  }
  out.push({ name: cleaned, score });
}

function logoAltFromHtml(html: string): string | null {
  const imgRe = /<img\b[^>]*\balt\s*=\s*["']([^"']{2,80})["'][^>]*>/gi;
  const headerChunk = html.slice(0, Math.min(html.length, 24_000));
  let match: RegExpExecArray | null;
  const alts: string[] = [];
  while ((match = imgRe.exec(headerChunk))) {
    const alt = (match[1] ?? "").trim();
    if (!alt || alt.length > 60) continue;
    if (/logo|לוגו|icon|אייקון/i.test(match[0]!) || /logo/i.test(alt)) {
      alts.push(alt.replace(/\s*logo\s*/gi, "").trim());
    }
  }
  for (const alt of alts) {
    if (alt && !looksLikeServiceOrSeoHeadline(alt)) return alt;
  }
  return null;
}

function copyrightNameFromHtml(html: string): string | null {
  const footer = html.slice(-12_000);
  const m = footer.match(/(?:©|כל\s+הזכויות)[^<]{0,40}?([^\d©<|]{3,60}?)(?:\s*[-|–]\s*)?\s*20\d{2}/i);
  return m?.[1]?.replace(/\s+/g, " ").trim() ?? null;
}

function nameFromJsonLdNodes(html: string | undefined): { org: string | null; website: string | null } {
  let org: string | null = null;
  let website: string | null = null;
  if (!html) return { org, website };
  for (const node of extractJsonLdObjects(html)) {
    const types = nodeTypes(node);
    if (types.some((t) => /WebSite/i.test(t))) {
      const name = node["name"];
      if (typeof name === "string" && name.trim() && !website) website = name.trim();
    }
    if (
      types.some((t) =>
        /Organization|LocalBusiness|Store|ProfessionalService|HealthAndBeautyBusiness|BeautySalon|DaySpa|MovingCompany/i.test(
          t,
        ),
      )
    ) {
      const name = node["name"];
      if (typeof name === "string" && name.trim() && !org) org = name.trim();
    }
  }
  return { org, website };
}

function aboutPage(pages: readonly AnalyzablePage[]): AnalyzablePage | undefined {
  return pages.find(
    (p) =>
      p.readable &&
      (/about|אודות|מי-אנחנו|עלינו/i.test(p.url) || /about|אודות|עלינו|מי אנחנו/i.test(p.label)),
  );
}

/**
 * Cross-check schema, meta, logo, about page and titles — never prefer a service/SEO headline as the brand.
 */
export function inferBusinessNameFromSite(input: {
  pages: readonly AnalyzablePage[];
  jsonLdName: string | null;
  homeHtml?: string;
  /** Extra HTML (inner pages) for structured-data cross-check. */
  supplementalHtml?: Iterable<string>;
}): { name: string | null; certain: boolean } {
  const candidates: { name: string; score: number }[] = [];
  const home = input.pages.find((p) => p.role === "home");
  const homeH1 = home?.parsed.h1[0]?.trim() ?? "";

  pushCandidate(input.jsonLdName, 100, candidates);
  const homeLd = nameFromJsonLdNodes(input.homeHtml);
  pushCandidate(homeLd.org, 98, candidates);
  pushCandidate(cleanBusinessName(homeLd.website), 94, candidates);
  for (const html of input.supplementalHtml ?? []) {
    const extra = nameFromJsonLdNodes(html);
    pushCandidate(extra.org, 88, candidates);
    pushCandidate(cleanBusinessName(extra.website), 86, candidates);
  }
  if (input.homeHtml) {
    const ogSite = cleanBusinessName(metaContentFromHtml(input.homeHtml, "og:site_name"));
    pushCandidate(ogSite, 92, candidates);
    pushCandidate(metaContentFromHtml(input.homeHtml, "application-name"), 88, candidates);
    pushCandidate(logoAltFromHtml(input.homeHtml), 75, candidates);
    pushCandidate(copyrightNameFromHtml(input.homeHtml), 60, candidates);
  }

  const about = aboutPage(input.pages);
  if (about?.parsed.title && !isNavigationLabel(about.parsed.title) && !isNavigationLabel(about.label)) {
    const fromAbout = businessNameFromPageTitle(about.parsed.title);
    if (fromAbout?.name && !isNavigationLabel(fromAbout.name)) {
      pushCandidate(fromAbout.name, fromAbout.certain ? 85 : 70, candidates);
    }
  }

  const contact = input.pages.find(
    (p) => p.readable && (/contact|יצירת|צור[- ]קשר/i.test(p.url) || /contact|יצירת קשר/i.test(p.label)),
  );
  if (contact?.parsed.title) {
    const fromContact = businessNameFromPageTitle(contact.parsed.title);
    if (fromContact?.certain) pushCandidate(fromContact.name, 80, candidates);
  }

  if (home?.parsed.title) {
    const fromTitle = businessNameFromPageTitle(home.parsed.title);
    if (fromTitle?.name && !looksLikeServiceOrSeoHeadline(fromTitle.name)) {
      pushCandidate(fromTitle.name, fromTitle.certain ? 78 : 55, candidates);
    }
  }

  if (homeH1 && !looksLikeServiceOrSeoHeadline(homeH1)) {
    pushCandidate(businessNameFromPageTitle(homeH1)?.name ?? homeH1, 40, candidates);
  }

  candidates.sort((a, b) => b.score - a.score);
  let best = candidates[0];
  if (best && (isNavigationLabel(best.name) || looksLikeServiceFragment(best.name))) {
    best = candidates.find((c) => !isNavigationLabel(c.name) && !looksLikeServiceFragment(c.name)) ?? best;
  }
  if (!best) {
    if (home?.parsed.title) {
      const fromTitle = businessNameFromPageTitle(home.parsed.title);
      if (fromTitle?.name && !looksLikeServiceFragment(fromTitle.name)) {
        return { name: fromTitle.name, certain: fromTitle.certain };
      }
    }
    return { name: null, certain: false };
  }

  const certain =
    !isNavigationLabel(best.name) &&
    (best.score >= 85 ||
      (best.score >= 78 && !looksLikeServiceOrSeoHeadline(best.name) && best.name !== homeH1));

  return { name: best.name, certain };
}

/** Infer brand from service headlines on the homepage (e.g. «אקספרס הובלות לדירות» → «אקספרס הובלות»). */
export function brandHintFromOfferings(offerings: readonly string[]): string | null {
  for (const raw of offerings) {
    const o = stripVisualMarks(raw.trim());
    if (o.length < 6) continue;
    const apt = o.match(/^(.{4,40}?)\s+לדירות$/u);
    if (apt?.[1]) {
      const candidate = cleanBusinessName(apt[1]);
      if (
        candidate &&
        !looksLikeServiceFragment(candidate) &&
        !isNavigationLabel(candidate) &&
        !looksLikeServiceOrSeoHeadline(candidate)
      ) {
        return candidate;
      }
    }
    const prefix = o.match(/^([\p{L}][\p{L}\s.'-]{2,28})\s+(?:הובלות|הובלה)\b/u);
    if (prefix?.[1]) {
      const candidate = cleanBusinessName(prefix[1]);
      if (candidate && candidate.split(/\s+/).length >= 2 && !looksLikeServiceFragment(candidate)) {
        return `${candidate} הובלות`.replace(/\s+/g, " ").trim();
      }
    }
  }
  return null;
}