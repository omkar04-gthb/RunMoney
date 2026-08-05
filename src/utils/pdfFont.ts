import { jsPDF } from 'jspdf';

let cachedRegularBase64: string | null = null;
let cachedBoldBase64: string | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    const sub = bytes.subarray(i, i + chunk);
    binary += String.fromCharCode.apply(null, Array.from(sub));
  }
  return window.btoa(binary);
}

/**
 * Loads and registers custom TTF fonts (Roboto) into jsPDF instance.
 * Ensures full Unicode support for ₹ (Indian Rupee symbol) and crisp, clear digits.
 */
export async function registerPdfFonts(doc: jsPDF): Promise<string> {
  try {
    if (!cachedRegularBase64 || !cachedBoldBase64) {
      const [regRes, boldRes] = await Promise.all([
        fetch('/fonts/Roboto-Regular.ttf'),
        fetch('/fonts/Roboto-Bold.ttf')
      ]);

      if (regRes.ok && boldRes.ok) {
        const [regBuf, boldBuf] = await Promise.all([
          regRes.arrayBuffer(),
          boldRes.arrayBuffer()
        ]);
        cachedRegularBase64 = arrayBufferToBase64(regBuf);
        cachedBoldBase64 = arrayBufferToBase64(boldBuf);
      }
    }

    if (cachedRegularBase64 && cachedBoldBase64) {
      doc.addFileToVFS('Roboto-Regular.ttf', cachedRegularBase64);
      doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');

      doc.addFileToVFS('Roboto-Bold.ttf', cachedBoldBase64);
      doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');

      doc.setFont('Roboto', 'normal');
      return 'Roboto';
    }
  } catch (err) {
    console.warn('Custom font load failed, falling back to standard font:', err);
  }

  doc.setFont('helvetica', 'normal');
  return 'helvetica';
}
