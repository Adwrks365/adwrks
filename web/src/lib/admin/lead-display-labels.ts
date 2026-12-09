import { isContactFormId, resolveFormLabel } from "@/lib/email/contact-form-ids";
import { PUBLIC_TOOLS } from "@/lib/tools/catalog";

const TOOL_LABELS_HE: Record<string, string> = {
  "organic-seo": "קידום אורגני (SEO)",
  "google-ads": "Google Ads",
  referral: "הפניה",
  "meta-ads": "Meta Ads",
  organic: "אורגני",
  direct: "ישיר / ללא מקור מזוהה",
  "tool-public": "כלי ציבורי באתר",
  "google-maps": "Google Maps",
  email: "אימייל / ניוזלטר",
  linkedin: "LinkedIn",
  bing: "Bing",
  "visibility-scan": "בדיקת נראות",
  visibility_check: "בדיקת נראות",
  whatsapp: "WhatsApp",
};

const SOURCE_LABEL_HE: Record<string, string> = {
  website: "טופס באתר",
  landing: "דף נחיתה",
  form: "טופס ייעודי",
  chat: "צ'אט / וואטסאפ",
  referral: "הפניה",
};

const SERVICE_SLUG_HE: Record<string, string> = {
  seo: "קידום אורגני (SEO)",
  "google-ads": "Google Ads",
  "website-building": "בניית אתרים",
  "social-media-management": "ניהול סושיאל",
  "hosting-plans": "שירותי אחסון אתרים",
};

const FORM_ID_HE: Record<string, string> = {
  "contact-main": "טופס יצירת קשר",
  "contact-wb": "טופס בניית אתר",
  "whatsapp-widget": "ווידג'ט WhatsApp",
  "site-chat": "צ'אט באתר",
  "visibility-report-email": "בקשה לקבלת דוח נראות במייל",
};

const MARKETING_SOURCE_HE: Record<string, string> = {
  google: "Google",
  cpc: "מודעות בתשלום (CPC)",
  partner: "שותף",
  meta: "Meta",
  organic: "אורגני",
  whatsapp: "WhatsApp",
  tool: "כלי באתר",
  maps: "מפות",
  newsletter: "ניוזלטר",
  agency: "סוכנות",
  bing: "Bing",
  social: "רשתות חברתיות",
  direct: "ישיר",
  event: "אירוע",
};

function titleCaseFallback(raw: string): string {
  return raw.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function labelLeadToolId(toolId: string | null | undefined): string {
  if (!toolId?.trim()) return "—";
  const id = toolId.trim();
  if (TOOL_LABELS_HE[id]) return TOOL_LABELS_HE[id];
  const catalog = PUBLIC_TOOLS.find((t) => t.id === id);
  if (catalog) return catalog.labels.he.title;
  return titleCaseFallback(id);
}

export function labelLeadSourceLabel(sourceLabel: string | null | undefined): string {
  if (!sourceLabel?.trim()) return "—";
  const key = sourceLabel.trim().toLowerCase();
  return SOURCE_LABEL_HE[key] ?? titleCaseFallback(sourceLabel);
}

export function labelMarketingSource(marketingSource: string | null | undefined): string {
  if (!marketingSource?.trim()) return "לא ידוע";
  const key = marketingSource.trim().toLowerCase();
  if (MARKETING_SOURCE_HE[key]) return MARKETING_SOURCE_HE[key];
  if (key.includes("gclid")) return "Google Ads (gclid)";
  return marketingSource;
}

export function labelFormId(formId: string | null | undefined): string {
  if (!formId?.trim()) return "—";
  const id = formId.trim();
  if (FORM_ID_HE[id]) return FORM_ID_HE[id];
  if (isContactFormId(id)) return resolveFormLabel(id);
  return `טופס (${id})`;
}

export function labelServiceSlug(serviceSlug: string | null | undefined): string {
  if (!serviceSlug?.trim()) return "—";
  const key = serviceSlug.trim().toLowerCase();
  return SERVICE_SLUG_HE[key] ?? titleCaseFallback(serviceSlug);
}

/** Primary channel for tables/charts — prefers tool, else form type, else page source. */
export function labelLeadChannel(lead: {
  tool_id?: string | null;
  form_id?: string | null;
  source_label?: string | null;
}): string {
  if (lead.tool_id?.trim()) return labelLeadToolId(lead.tool_id);
  if (lead.form_id?.trim()) return labelFormId(lead.form_id);
  return labelLeadSourceLabel(lead.source_label);
}

export type ChartSlice = { key: string; label: string; value: number };

export function aggregateTopChartSlices(
  counts: Record<string, number>,
  labelKey: (key: string) => string,
  topN = 7,
  othersLabel = "אחרים",
): ChartSlice[] {
  const entries = Object.entries(counts)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return [];
  const head = entries.slice(0, topN);
  const tail = entries.slice(topN);
  const slices: ChartSlice[] = head.map(([key, value]) => ({
    key,
    label: labelKey(key),
    value,
  }));
  if (tail.length > 0) {
    slices.push({
      key: "__others__",
      label: othersLabel,
      value: tail.reduce((s, [, v]) => s + v, 0),
    });
  }
  return slices;
}