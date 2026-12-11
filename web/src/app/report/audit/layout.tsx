import type { ReactNode } from "react";

export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** Public audit reports — outside [locale] marketing shell (no ad tags). */
export default function SharedAuditReportLayout({ children }: { children: ReactNode }) {
  return children;
}