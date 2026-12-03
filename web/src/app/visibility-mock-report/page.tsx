import { notFound } from "next/navigation";
import { buildVisibilityQaReport } from "@/lib/business-visibility/build-visibility-qa-report";
import { SITE_CHECK_EN_PATH, SITE_CHECK_HE_PATH } from "@/lib/pages/site-check/paths";
import { getSiteCheckView } from "@/lib/pages/site-check/registry";
import { VisibilityQaClient } from "./VisibilityQaClient";

export const dynamic = "force-dynamic";

export default async function VisibilityMockReportPage({
  searchParams,
}: {
  searchParams: Promise<{ locale?: string }>;
}) {
  if (process.env.VERCEL_ENV === "production" && process.env.QA_VISIBILITY_FIXTURE_PAGE !== "true") {
    notFound();
  }
  const sp = await searchParams;
  const locale = sp.locale === "en" ? "en" : "he";
  const view = getSiteCheckView(locale === "en" ? SITE_CHECK_EN_PATH : SITE_CHECK_HE_PATH, locale);
  if (!view) notFound();
  const report = await buildVisibilityQaReport(locale);
  return (
    <main className="site-check-page" style={{ maxWidth: 960, margin: "0 auto", padding: "1.5rem" }}>
      <p className="site-check-demo-flag" role="status">
        {locale === "en" ? "PR #48 QA fixture — mock providers only" : "תצוגת QA ל-PR #48 — ספקי mock בלבד"}
      </p>
      <VisibilityQaClient locale={locale} copy={view.copy} report={report} />
    </main>
  );
}