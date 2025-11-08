import  jsPDF  from "jspdf";
import "jspdf-autotable";

import { addHeaderSection } from "../report/sections/headerSections.js";
import { addProfileSection } from "../report/sections/profileSection.js";
import { addEmotionSection } from "../report/sections/emotionSection.js";
import { addHighlightsSection } from "../report/sections/highlightsSection.js";
import { addNextStepsSection } from "../report/sections/nextStepsSection.js";
import { addInsightsSection } from "../report/sections/insightsSection.js";
import { addFooterSection } from "../report/sections/footerSection.js";

/**
 * Builds and downloads the full Zerodha AI Session Report.
 *
 * @param {Object} userInfo - { name, age, profession, maritalStatus }
 * @param {Array} conversation - [{role, content}, ...]
 * @param {Object} emotionData - { emotion, confidence }
 * @param {string|null} userPhoto - Base64 image from webcam
 * @param {string|null} aiSummary - Optional AI-generated insights
 */
export default async function generateSessionReport(
  userInfo,
  conversation,
  emotionData,
  userPhoto = null,
  aiSummary = ""
) {
  try {
    // 🧾 Create PDF instance
    const doc = new jsPDF("p", "mm", "a4");
    let y = 25; // starting Y offset

    // 1️⃣ Header
    y = addHeaderSection(
      doc,
      "Zerodha AI Investment Summary",
      `Generated on ${new Date().toLocaleDateString()}`
    );

    // 2️⃣ Profile Section (async to handle image)
    y = await addProfileSection(doc, userInfo, userPhoto, y);

    // 3️⃣ Emotion Analysis
    y = addEmotionSection(doc, emotionData, y);

    // 4️⃣ Insights (AI-powered)
    y = addInsightsSection(doc, aiSummary, y);

    // 5️⃣ Highlights (conversation log)
    y = addHighlightsSection(doc, conversation, y);

    // 6️⃣ Recommended Next Steps
    y = addNextStepsSection(doc, y);

    // 7️⃣ Footer
    y = addFooterSection(doc, y);

    // 💾 Save the PDF
    const fileName = `Zerodha_Report_${userInfo?.name || "User"}.pdf`;
    doc.save(fileName);

    console.log(`✅ Report generated successfully: ${fileName}`);
  } catch (err) {
    console.error("❌ Failed to generate report:", err);
    alert("Error generating report. Please try again.");
  }
}
