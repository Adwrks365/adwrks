import { PAGESPEED_INSIGHTS_EMBED_SLOT } from "@/lib/pagespeed/pagespeed-insights-data";

const POST_MARKER = "elementor-21496";
const LINKS_MARKER = "adwrks-speed-links-2026-11";

function speedCrossLinkBlock(pagePath?: string): string {
  const isEn = pagePath?.startsWith("/en/");
  const visibility = isEn
    ? '<a href="/en/website-check/">visibility check</a>'
    : '<a href="/בדיקת-אתר/">בדיקת נראות בגוגל וב-AI</a>';
  const body = isEn
    ? `<strong>Speed is part of SEO:</strong> Core Web Vitals affect experience and organic quality signals. After testing above, also try our ${visibility} (sample, not a ranking guarantee). For hands-on help — <a href="/en/website-building/">website projects</a>, <a href="/en/hosting-plans/">hosting</a>, or <a href="/en/seo/">SEO</a>.`
    : `<strong>מהירות היא חלק מ-SEO:</strong> LCP, INP ו-CLS משפיעים על חוויית המשתמש ועל איכות אורגנית. אחרי הבדיקה בכלי למעלה, אפשר גם להריץ ${visibility} (דגימה, לא הבטחת דירוג). לליווי מקצועי — <a href="/website-building/">שדרוג או בניית אתר</a>, <a href="/hosting-plans/">אחסון ותחזוקה</a>, או <a href="/seo/">קידום אורגני (SEO)</a>.`;
  return `<section class="elementor-section elementor-top-section adwrks-speed-cross-links" data-adwrks-content="${LINKS_MARKER}"><div class="elementor-element elementor-widget elementor-widget-text-editor">
<p>${body}</p>
</div></section>`;
}

/** Non-invasive cross-links immediately after the PageSpeed tool embed. */
export function injectPageSpeedCrossLinks(html: string, pagePath?: string): string {
  if (!html.includes(POST_MARKER)) {
    return html;
  }

  const visibilityHref = pagePath?.startsWith("/en/") ? "/en/website-check/" : "/בדיקת-אתר/";
  if (html.includes(LINKS_MARKER)) {
    if (html.includes(visibilityHref)) return html;
    const oldBlock =
      /<section class="elementor-section elementor-top-section adwrks-speed-cross-links" data-adwrks-content="adwrks-speed-links-2026-11">[\s\S]*?<\/section>/i;
    if (oldBlock.test(html)) {
      return html.replace(oldBlock, speedCrossLinkBlock(pagePath));
    }
    return html;
  }

  const slotIndex = html.indexOf(PAGESPEED_INSIGHTS_EMBED_SLOT);
  if (slotIndex === -1) {
    const marker = 'data-adwrks-pagespeed-insights"></div>';
    const markerIndex = html.indexOf(marker);
    if (markerIndex === -1) return html;
    const insertAt = markerIndex + marker.length;
    return `${html.slice(0, insertAt)}${speedCrossLinkBlock(pagePath)}${html.slice(insertAt)}`;
  }

  const insertAt = slotIndex + PAGESPEED_INSIGHTS_EMBED_SLOT.length;
  return `${html.slice(0, insertAt)}${speedCrossLinkBlock(pagePath)}${html.slice(insertAt)}`;
}