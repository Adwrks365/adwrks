import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Heebo } from "next/font/google";
import "@/styles/admin-console.css";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
  variable: "--font-heebo",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ADWRKS Admin",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

/** Isolated document shell for /admin (public site uses [locale]/layout html). */
export default function AgencyAdminDocumentLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={heebo.variable}>
      <body className={`admin-app admin-body ${heebo.className}`}>
        <div className="admin-root">{children}</div>
      </body>
    </html>
  );
}