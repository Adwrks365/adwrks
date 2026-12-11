import type { ReactNode } from "react";
import { ClientReportDocumentShell } from "@/components/report/ClientReportDocumentShell";

export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** Public audit reports — isolated document shell (Heebo + admin client-report CSS), no marketing/ad tags. */
export default function SharedAuditReportLayout({ children }: { children: ReactNode }) {
  return <ClientReportDocumentShell>{children}</ClientReportDocumentShell>;
}