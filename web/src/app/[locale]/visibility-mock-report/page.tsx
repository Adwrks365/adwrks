import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { buildVisibilityQaReport } from "@/lib/business-visibility/build-visibility-qa-report";
import { SITE_CHECK_EN_PATH, SITE_CHECK_HE_PATH } from "@/lib/pages/site-check/paths";
import { getSiteCheckView } from "@/lib/pages/site-check/registry";
import type { Locale } from "@/i18n/routing";
import { VisibilityQaClient } from "./VisibilityQaClient";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function VisibilityMockReportPage({ params }: Props) {
  if (process.env.VERCEL_ENV === "production" && process.env.QA_VISIBILITY_FIXTURE_PAGE !== "true") {
    notFound();
  }
  const { locale: localeParam } = await params;
  const locale: Locale = localeParam === "en" ? "en" : "he";
  const view = getSiteCheckView(locale === "en" ? SITE_CHECK_EN_PATH : SITE_CHECK_HE_PATH, locale);
  if (!view) notFound();
  const report = await buildVisibilityQaReport(locale);
  const demoNote =
    locale === "en"
      ? "QA fixture — mock providers only (same layout as site check)."
      : "תצוגת QA — ספקי mock בלבד (אותו layout כמו בדיקת אתר).";

  return (
    <article className="sp-page structured-page site-check-page">
      <section className="site-check-hero-band" aria-label={view.copy.title}>
        <div className="site-check-hero-bg" aria-hidden="true" />
        <Container className="site-check-container">
          <p className="site-check-demo-flag" role="status">
            {demoNote}
          </p>
          <div className="site-check-live site-check-live--ready" aria-live="polite">
            <div className="site-check-report-body site-check-fade-in">
              <VisibilityQaClient locale={locale} copy={view.copy} report={report} />
            </div>
          </div>
        </Container>
      </section>
    </article>
  );
}