import type { AgencyLeadInsert } from "./leads-server";
import { resolveLeadSource } from "./lead-sources";

export function agencyLeadFromContactForm(input: {
  formId: string;
  name: string;
  phone: string;
  email?: string;
  message?: string;
  pagePath?: string;
  pageUrl?: string;
}): AgencyLeadInsert {
  const src = resolveLeadSource({
    formId: input.formId,
    pagePath: input.pagePath,
    pageUrl: input.pageUrl,
    message: input.message,
  });

  return {
    fullName: input.name,
    phone: input.phone,
    email: input.email,
    websiteUrl: src.websiteUrl,
    sourceLabel: input.formId,
    formId: input.formId,
    formLabelHe: src.formLabelHe,
    toolId: src.toolId,
    serviceSlug: src.serviceSlug,
    serviceLabelHe: src.serviceLabelHe,
    marketingSource: src.marketingSource,
    pagePath: input.pagePath,
    pageUrl: input.pageUrl,
    locale: src.locale,
  };
}