import type { AgencyLeadInsert } from "./leads-server";

function detectLocale(pagePath?: string): "he" | "en" {
  const p = pagePath?.trim() ?? "";
  return p.startsWith("/en/") || p === "/en" ? "en" : "he";
}

export function agencyLeadFromContactForm(input: {
  formId: string;
  name: string;
  phone: string;
  email?: string;
  message?: string;
  pagePath?: string;
  pageUrl?: string;
}): AgencyLeadInsert {
  const pagePath = input.pagePath?.trim();
  let toolId: string | undefined;
  if (input.formId === "site-check") toolId = "visibility";
  else if (pagePath?.includes("מהירות") || pagePath?.includes("website-speed")) toolId = "pagespeed";
  else if (pagePath?.includes("roi") || pagePath?.includes("מחשבון-roi")) toolId = "roi_calculator";
  else if (pagePath?.includes("כלי-בדיקה") || pagePath?.includes("/en/tools/")) toolId = "tools_hub";

  const websiteFromMessage =
    input.message?.match(/https?:\/\/[^\s]+/)?.[0]?.replace(/[).,]+$/, "") ?? undefined;

  return {
    fullName: input.name,
    phone: input.phone,
    email: input.email,
    websiteUrl: websiteFromMessage,
    sourceLabel: input.formId,
    toolId,
    pagePath,
    pageUrl: input.pageUrl,
    locale: detectLocale(pagePath),
  };
}