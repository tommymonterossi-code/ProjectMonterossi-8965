import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export async function exportNodeToPdf(node: HTMLElement, filename: string) {
  const canvas = await html2canvas(node, {
    scale: 2,
    backgroundColor: "#0a0a0f",
    useCORS: true,
    logging: false,
    onclone: (doc) => {
      const el = doc.querySelector('[data-pdf-hide="true"]') as HTMLElement | null;
      if (el) el.style.display = "none";
    },
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const imgW = pageW;
  const imgH = (canvas.height * pageW) / canvas.width;

  let y = 0;
  let remaining = imgH;
  let page = 0;

  while (remaining > 0) {
    if (page > 0) pdf.addPage();
    pdf.addImage(imgData, "PNG", 0, -y, imgW, imgH);
    y += pageH;
    remaining -= pageH;
    page++;
  }

  pdf.save(filename);
}
