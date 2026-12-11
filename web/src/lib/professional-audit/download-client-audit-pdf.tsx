"use client";

import { createRoot } from "react-dom/client";
import type { ClientSafeReport } from "./client-report-model";
import { professionalAuditPdfFilename } from "./client-report-copy";
import { downloadPdfFromElement } from "./download-audit-pdf";
import { ClientAuditPdfDocument } from "@/components/admin/professional-audit/ClientAuditPdfDocument";

async function waitForLayout(host: HTMLElement): Promise<void> {
  await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  const imgs = [...host.querySelectorAll("img")];
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) resolve();
          else {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          }
        }),
    ),
  );
  await new Promise((r) => setTimeout(r, 120));
}

export async function downloadClientAuditPdf(report: ClientSafeReport, at = new Date()): Promise<void> {
  const host = document.createElement("div");
  host.setAttribute("data-client-pdf-mount", "1");
  host.style.cssText = "position:fixed;left:-14000px;top:0;width:920px;z-index:-1;pointer-events:none;";
  document.body.appendChild(host);

  const root = createRoot(host);
  try {
    root.render(<ClientAuditPdfDocument report={report} />);
    await waitForLayout(host);
    const el = host.querySelector("#client-audit-pdf-root");
    if (!el || !(el instanceof HTMLElement)) {
      throw new Error("client_pdf_root_missing");
    }
    await downloadPdfFromElement(el, professionalAuditPdfFilename(report.websiteUrl, at));
  } finally {
    root.unmount();
    host.remove();
  }
}