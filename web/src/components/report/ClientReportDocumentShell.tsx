import { Heebo } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/admin-console.css";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
  variable: "--font-heebo",
});

/** Isolated html/body for public client reports — same tokens/CSS as admin client report, no admin chrome. */
export function ClientReportDocumentShell({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} admin-client-report-mode`}>
      <body className={`admin-app admin-body ${heebo.className} admin-client-report-page`}>{children}</body>
    </html>
  );
}