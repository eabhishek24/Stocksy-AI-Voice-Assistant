//import "jspdf-autotable";
import { autoTable } from "jspdf-autotable";

import { colors, fonts } from "../../utils/pdfStyles";
import { cleanText } from "../../utils/textUtils";

/**
 * Adds the Key Discussion Highlights section.
 * Displays last few exchanges (Client vs Alex) as a clean table.
 *
 * @param {jsPDF} doc - jsPDF instance
 * @param {Array} conversation - list of {role, content}
 * @param {number} startY - starting Y position
 * @param {number} margin - left margin (default: 20)
 * @returns {number} - new Y position after section
 */
export function addHighlightsSection(doc, conversation, startY = 40, margin = 20) {
  let y = startY;

  // 🏷️ Section Heading
  doc.setFont("helvetica", "bold");
  doc.setFontSize(fonts.heading);
  doc.setTextColor(...colors.primary);
  doc.text("Key Discussion Highlights", margin, (y += 10));

  doc.setFont("helvetica", "normal");
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(fonts.body);

  // pre-process Alex's message before giving it to doc.autoTable()
  const highlights = conversation.slice(-5).flatMap((msg) => {
    const speaker = msg.role === "user" ? "Client" : "Alex";
    const content = cleanText(msg.content);

    // Split content by newlines and filter out any empty strings
    const parts = content.split('\n').filter(part => part.trim() !== '');

    // If there's only one part (or it's the client), return a single row
    if (parts.length <= 1) {
      return [[speaker, content]];
    }

    // It's a multi-part message (Alex)
    // Map each part to its own row
    // Only the first part gets the "Speaker" name
    return parts.map((part, index) => {
      const rowSpeaker = (index === 0) ? speaker : '';
      return [rowSpeaker, part.trim()];
    });
  });

  if (highlights.length === 0) {
    highlights.push(["-", "No discussion data available."]);
  }

  // 🧾 Render chat as a table
  autoTable(doc, {
    startY: y + 5,
    head: [["Speaker", "Message"]],
    body: highlights,
    theme: "striped",
    headStyles: {
      fillColor: colors.primary,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
    },
    styles: {
      fontSize: 10,
      cellPadding: 4,
      valign: "top",
      textColor: [0, 0, 0],
    },
    alternateRowStyles: { fillColor: [245, 248, 255] },
    columnStyles: {
      0: { cellWidth: 30, fontStyle: "bold", textColor: colors.primary },
      1: { cellWidth: 130 },
    },
    margin: { left: margin, right: margin },
  });

  y = doc.lastAutoTable.finalY + 10;

  // ✨ Add divider
  doc.setDrawColor(...colors.lightGray);
  doc.line(margin, y, 190, y);

  return y + 10;
}
