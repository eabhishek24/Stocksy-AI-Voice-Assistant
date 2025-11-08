import { colors, fonts } from "../../utils/pdfStyles";

import { checkPageBreak } from "../../utils/pdfStyles";

/**
 * Adds Emotional Analysis section to the Zerodha report.
 * Displays detected emotion and confidence percentage.
 *
 * @param {jsPDF} doc - jsPDF instance
 * @param {Object} emotionData - { emotion, confidence }
 * @param {number} startY - starting Y coordinate
 * @param {number} margin - left margin
 * @returns {number} - new Y position for next section
 */
export function addEmotionSection(doc, emotionData, startY = 40, margin = 20) {
  if (!emotionData) return startY + 10;

  let y = startY;
  const topMargin = 20; // Y-position to use on a new page

  // Check for page break before drawing anything
  y = checkPageBreak(doc, y, topMargin);

  // 🎯 Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(fonts.heading);
  doc.setTextColor(...colors.primary);
  doc.text("Emotional Analysis", margin, (y += 10));

  // 🧠 Reset to normal text
  doc.setFont("helvetica", "normal");
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(fonts.body);

  // 🧩 Extract emotion info
  const emotion = emotionData.emotion || "neutral";
  const confidence = emotionData.confidence
    ? (emotionData.confidence * 100).toFixed(0)
    : "N/A";

  y = checkPageBreak(doc, y + 16, topMargin); // Check for the next two lines

  // 🎨 Draw Data
  // This is the fix: simply remove the ${emoji} part
  doc.text(`Detected Emotion: ${emotion.toUpperCase()}`, margin, (y += 8));
  doc.text(`Confidence Level: ${confidence}%`, margin, (y += 8));

  // 🧭 Quick Interpretation (adds human touch)
  let interpretation = "";
  switch (emotion.toLowerCase()) {
    case "happy":
      interpretation = "You seemed engaged and confident during the conversation — a great sign of financial clarity.";
      break;
    case "neutral":
      interpretation = "Your emotional state was balanced — an ideal mindset for rational investment decisions.";
      break;
    case "sad":
      interpretation = "You appeared slightly concerned — Alex recommends revisiting your financial goals to regain confidence.";
      break;
    case "angry":
      interpretation = "You seemed stressed — a good time to take a breather and approach financial planning calmly.";
      break;
    case "surprised":
      interpretation = "You showed surprise — possibly at new insights! That curiosity can fuel better financial growth.";
      break;
    default:
      interpretation = "Your emotional signals appeared steady — consistency is key in long-term investing.";
      break;
  }

  const wrappedInterpretation = doc.splitTextToSize(interpretation, 170);
  const textHeight = (wrappedInterpretation.length) * 5; // Estimate height

  // Check if interpretation will fit
  y = checkPageBreak(doc, y + textHeight + 10, topMargin);
  doc.text(wrappedInterpretation, margin, (y += 10));
  y += textHeight - 5; // Advance y by the text height

  // ✨ Subtle separator line
  y = checkPageBreak(doc, y + 10, topMargin); // Check for divider
  doc.setDrawColor(...colors.lightGray);
  doc.line(margin, (y += 10), 190, y);

  return y + 10;
}
