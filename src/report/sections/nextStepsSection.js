import { colors, fonts } from "../../utils/pdfStyles";

/**
 * Adds the "Recommended Next Steps" section to the PDF.
 * Displays a bullet list of investment actions.
 *
 * @param {jsPDF} doc - jsPDF instance
 * @param {number} startY - starting Y position
 * @param {number} margin - left margin (default: 20)
 * @returns {number} - new Y position after section
 */
export function addNextStepsSection(doc, startY = 40, margin = 20) {
  let y = startY;

  // 🏷️ Section Heading
  doc.setFont("helvetica", "bold");
  doc.setFontSize(fonts.heading);
  doc.setTextColor(...colors.accent);
  doc.text("Recommended Next Steps", margin, (y += 10));

  doc.setFont("helvetica", "normal");
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(fonts.body);

  // 📈 The Actionable Steps
  const steps = [
    "\u2022  Start SIPs in 2–3 diversified mutual funds.",
    "\u2022  Build an emergency fund covering 6–12 months of expenses.",
    "\u2022  Review your portfolio quarterly with Alex.",
    "\u2022  Avoid emotional trading and focus on long-term consistency.",
    "\u2022  Explore tax-saving investments like ELSS or PPF.",
  ];

  // Render each step with consistent spacing and text wrapping
  const lineWidth = 170;
  steps.forEach((step) => {
    const wrapped = doc.splitTextToSize(step, lineWidth);
    doc.text(wrapped, margin, (y += 8));
    y += wrapped.length * 5; // consistent spacing
  });

  // 💬 Motivational Note
  doc.setFont("helvetica", "italic");
  doc.setFontSize(fonts.small);
  doc.setTextColor(...colors.gray);
  const note =
    "Remember: Smart investing is about patience, discipline, and consistent growth. Alex will be here to assist whenever you need guidance.";
  const noteWrapped = doc.splitTextToSize(note, 170);
  doc.text(noteWrapped, margin, (y += 12));

  // ✨ Section Divider
  doc.setDrawColor(...colors.lightGray);
  doc.line(margin, (y += 8), 190, y);

  return y + 10;
}
