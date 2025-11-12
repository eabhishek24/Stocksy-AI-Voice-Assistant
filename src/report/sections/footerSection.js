import { colors, fonts } from "../../utils/pdfStyles";
import { checkPageBreak } from "../../utils/pdfStyles";

/**
 * Adds the footer section with date, branding, and signature line.
 *
 * @param {jsPDF} doc - jsPDF instance
 * @param {number} startY - starting Y position
 * @param {number} margin - left margin (default: 20)
 * @returns {number} - final Y position
 */
export function addFooterSection(doc, startY = 40, margin = 20) {
  let y = startY;
  const topMargin = 20;
  
  // Estimate the total height of the footer
  // Divider + Date + Signature + padding
  const footerHeight = 10 + 12 + 6 + 10;

  // Check if the *entire footer* will fit on the current page.
  // If not, add a new page first.
  y = checkPageBreak(doc, y + footerHeight, topMargin);


  // ✨ Divider line
  doc.setDrawColor(...colors.lightGray);
  doc.line(margin, (y += 10), 190, y);

  // 🗓️ Date and Time
  const date = new Date();
  const formattedDate = date.toLocaleDateString("en-IN", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const formattedTime = date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  doc.setFont("helvetica", "italic");
  doc.setFontSize(fonts.small);
  doc.setTextColor(...colors.gray);
  doc.text(`Generated on ${formattedDate} at ${formattedTime}`, margin, (y += 12));

  // 🖋️ Alex Signature Line
  doc.setFont("helvetica", "italic");
  doc.setFontSize(fonts.small + 1);
  doc.setTextColor(...colors.primary);
  doc.text("Powered by Alex — Stocksy AI Financial Assistant", margin, (y += 6));

  // 🏦 Optional: Placeholder for logo (future)
  // Uncomment when you have a logo base64:
  /*
  try {
    const logo = "data:image/png;base64,..."; // your logo here
    doc.addImage(logo, "PNG", 165, y - 18, 25, 8);
  } catch (err) {
    console.warn("Logo not added:", err);
  }
  */

  return y + 10;
}
