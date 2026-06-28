export async function generatePDF(htmlContent: string): Promise<Buffer> {
  throw new Error("PDF generation is not available in this environment. Please use the browser's print function to save as PDF.");
}
