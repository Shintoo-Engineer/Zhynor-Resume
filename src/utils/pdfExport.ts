// PDF export runs entirely in the browser — no server round trip, no cost
// per export, unlimited exports.
//
// We use html2canvas-pro (not plain html2canvas) because Tailwind CSS v4's
// default color palette is emitted as oklch()/color-mix() CSS, which the
// original html2canvas cannot parse — it throws mid-render and the export
// silently hangs with nothing downloaded. html2canvas-pro is a maintained
// drop-in fork that understands modern CSS color functions.
export async function exportElementToPdf(element: HTMLElement, filename: string): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas-pro'),
    import('jspdf'),
  ]);

  // Wait for web fonts to finish loading so the capture isn't taken mid-swap
  // (otherwise text can render with fallback metrics and look shifted/blank).
  if (document.fonts && document.fonts.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
  }

  // html2canvas has no built-in timeout — on a slow/low-end phone a stalled
  // render would otherwise spin the export button forever with no feedback.
  // Race it against a hard cap so the user always gets a result or an error.
  const canvas = await Promise.race([
    html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false }),
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 20000)),
  ]);

  const imgData = canvas.toDataURL('image/jpeg', 0.98);

  const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(`${filename || 'Resume'}.pdf`);
}
