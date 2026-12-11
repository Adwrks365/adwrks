export async function downloadPdfFromElement(el: HTMLElement, filename: string) {
  el.classList.add("admin-audit-accordion--pdf");
  try {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
    });
    const img = canvas.toDataURL("image/jpeg", 0.92);
    const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    const marginMm = 8;
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const contentW = pageW - marginMm * 2;
    const imgH = (canvas.height * contentW) / canvas.width;
    let heightLeft = imgH;
    let position = 0;
    pdf.addImage(img, "JPEG", marginMm, position, contentW, imgH);
    heightLeft -= pageH;
    while (heightLeft > 0) {
      position -= pageH;
      pdf.addPage();
      pdf.addImage(img, "JPEG", marginMm, position, contentW, imgH);
      heightLeft -= pageH;
    }
    const pageCount = pdf.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.setFontSize(9);
      pdf.text(`עמוד ${i} מתוך ${pageCount}`, pageW / 2, pageH - 5, { align: "center" });
    }
    pdf.save(filename);
  } finally {
    el.classList.remove("admin-audit-accordion--pdf");
  }
}