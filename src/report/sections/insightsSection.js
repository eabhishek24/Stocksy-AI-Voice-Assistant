import { colors, fonts } from "../../utils/pdfStyles";
import { cleanText } from "../../utils/textUtils";

import { checkPageBreak } from "../../utils/pdfStyles";

/**
 * Adds Alex's AI-powered financial insights section.
 *
 * @param {jsPDF} doc - jsPDF instance
 * @param {string} aiSummary - AI-generated financial summary
 * @param {number} startY - starting Y coordinate
 * @param {number} margin - left margin (default: 20)
 * @returns {number} - new Y position after section
 */
export function addInsightsSection(doc, aiSummary, startY = 40, margin = 20) {
  let y = startY;
  const topMargin = 20;

  // Check if we need to add a page *before* drawing the title
  y = checkPageBreak(doc, y, topMargin);

  // 🏷️ Section Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(fonts.heading);
  doc.setTextColor(...colors.primary);
  doc.text("AI-Powered Financial Insights", margin, (y += 10));

  doc.setFont("helvetica", "normal");
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(fonts.body);

  // 🧠 Fallback if no insights
  if (!aiSummary || typeof aiSummary !== "string" || aiSummary.trim() === "") {
      aiSummary =
        "Alex suggests focusing on consistent SIPs, keeping liquidity through an emergency fund, and gradually diversifying across mutual funds, equities, and fixed instruments.";
    }

  // 🧩 Clean + Format Summary
  const summaryText = cleanText(aiSummary);
  const paragraphs = summaryText.split(/\n+/).filter((p) => p.trim() !== "");

  // 🖋️ Add each paragraph with spacing
  paragraphs.forEach((p) => {
    const wrapped = doc.splitTextToSize(p, 170);

    // Check if the *entire paragraph* will fit. 
    // (wrapped.length * 5) is a rough height.
    let textHeight = wrapped.length * 5;
    y = checkPageBreak(doc, y + textHeight + 8, topMargin); // Check *future* y
   
    doc.text(wrapped, margin, (y += 8));
    //y += wrapped.length * 5;
    y += textHeight;
  });

  // 💬 Subtle Quote Box (for elegance)
  const quote =
    "“The goal isn’t to time the market — it’s to stay invested long enough for time to reward you.”";
  const wrappedQuote = doc.splitTextToSize(quote, 160);
  //doc.text(wrappedQuote, margin + 5, (y += 12));
  let quoteHeight = wrappedQuote.length * 5; // Use a similar height logic
  y = checkPageBreak(doc, y + quoteHeight + 12, topMargin); // Check for quote

  doc.setFont("helvetica", "italic");
  doc.setFontSize(fonts.small);
  doc.setTextColor(...colors.gray);
  doc.text(wrappedQuote, margin + 5, (y += 12));
  y += quoteHeight; // Advance y by the quote's height


  // ✨ Divider line
  y = checkPageBreak(doc, y + 8, topMargin); // Check for divider
  doc.setDrawColor(...colors.lightGray);
  doc.line(margin, (y += 8), 190, y);

  return y + 10;
}
