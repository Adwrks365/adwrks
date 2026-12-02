"use client";

import { ContactForm } from "@/components/ContactForm";
import type { Locale } from "@/i18n/routing";

type LocationPageContactFormProps = {
  locale: Locale;
  pageTitle: string;
  pagePath: string;
  submitLabel?: string;
};

export function LocationPageContactForm({
  locale,
  pageTitle,
  pagePath,
  submitLabel,
}: LocationPageContactFormProps) {
  return (
    <div className="sp-contact-form-wrap">
      <ContactForm
        formId="contact-page"
        locale={locale}
        pageTitle={pageTitle}
        pagePath={pagePath}
        submitLabel={submitLabel}
      />
    </div>
  );
}
