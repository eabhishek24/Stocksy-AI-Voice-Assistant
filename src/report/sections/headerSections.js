// 📁 src/report/sections/headerSection.js
import { colors } from "../../utils/pdfStyles";

/**
 * Draws the Zerodha-branded header section.
 * @param {jsPDF} doc - The jsPDF instance.
 * @param {string} title - The report title (default: "Zerodha AI Investment Summary").
 * @param {string} subtitle - Optional subtitle.
 * @returns {number} y - The Y position after header (for next section).
 */
export function addHeaderSection(doc, title = "Zerodha AI Investment Summary", subtitle = "") {
  const margin = 20;

  // 🟦 Zerodha Blue Header Bar
  doc.setFillColor(...colors.primary);
  doc.rect(0, 0, 210, 25, "F");

  // 🏷️ Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text(title, margin, 17);

  // 🗓️ Optional Subtitle (like "Generated Report - Nov 2025")
  if (subtitle) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.setTextColor(220);
    doc.text(subtitle, margin, 22);
  }

  // Reset styling for body text
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");

  // Return bottom of header for next section
  return 30;
}
