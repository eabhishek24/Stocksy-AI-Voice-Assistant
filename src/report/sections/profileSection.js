import jsPDF from "jspdf";
import { autoTable } from "jspdf-autotable";

import { colors, fonts } from "../../utils/pdfStyles.js";
import { preparePhotoForPdf } from "../../utils/imageUtils.js";

import { checkPageBreak } from "../../utils/pdfStyles.js"

export async function addProfileSection(doc, userInfo, userPhoto, startY = 30, margin = 20) {
  let y = startY;
  const topMargin = 20;

  // Add page-break check before drawing
  y = checkPageBreak(doc, y, topMargin);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(fonts.heading);
  doc.setTextColor(...colors.primary);
  doc.text("Client Profile", margin, (y += 10));

  let photoEndY = y; // y after title, by default
  const titleY = y; // Save the Y pos *after* the title

  // ✅ 1. Draw Photo
  if (userPhoto) {
    try {
      const photoForPdf = await preparePhotoForPdf(userPhoto);
      if (photoForPdf) {
        // Photo dimensions
        const photoX = 150; // Far right
        const photoY = titleY - 5; // Start above title
        const photoW = 35;
        const photoH = 35;

        doc.addImage(photoForPdf, "JPEG", photoX, photoY, photoW, photoH, undefined, "FAST");
        doc.setDrawColor(...colors.primary);
        doc.roundedRect(photoX, photoY, photoW, photoH, 3, 3);
        
        // Calculate the *final* Y position of the photo
        photoEndY = photoY + photoH + 5; // Photo bottom + padding
      }
    } catch (e) {
      // Silently fail
    }
  }

  // ✅ 2. Draw Table
  const profileData = [
  ["Name", userInfo?.name || "-"],
  ["Age", userInfo?.age || "-"],
  ["Profession", userInfo?.profession || "-"],
  ["Marital Status", userInfo?.maritalStatus || "-"]
  ];

  // Use autoTable as a function, not as a method
  autoTable(doc, {
    startY: titleY + 2,
    body: profileData,
    theme: "plain",
    styles: { 
      fontSize: 10,
      cellPadding: 2,
      textColor: [0, 0, 0] 
    },
    columnStyles: {
      0: { fontStyle: 'bold', textColor: colors.primary },
    },
    margin: { left: margin, right: 70 }, 
  });

  let tableEndY = doc.lastAutoTable.finalY;

  // ✅ 3. Find the "taller" element
  // The new 'y' is the MAX of the table's end or the photo's end
  let finalY = Math.max(tableEndY, photoEndY);

  // Add divider
  finalY = checkPageBreak(doc, finalY, topMargin);
  doc.setDrawColor(...colors.lightGray);
  doc.line(margin, finalY + 5, 190, finalY + 5);

  return finalY + 10;
}
