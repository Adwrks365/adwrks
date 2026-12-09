import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/admin-console.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ADWRKS Admin",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

/** Isolated document shell for /admin (public site uses [locale]/layout html). */
export default function AgencyAdminDocumentLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="admin-app admin-body">
        <div className="admin-root">{children}</div>
      </body>
    </html>
  );
}