export const colors = {
  primary: [37, 99, 235], // Zerodha blue
  accent: [0, 150, 0],
  gray: [120, 120, 120],
  lightGray: [230, 230, 230],
};

export const fonts = {
  heading: 14,
  body: 11,
  small: 9,
};

// A reusable function to add a new page if needed
export const checkPageBreak = (doc, y, topMargin = 20) => {
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageThreshold = pageHeight - 20; // 20mm from bottom

  if (y >= pageThreshold) {
    doc.addPage();
    return topMargin; // Return the new 'y' at the top of the new page
  }
  return y; // Return the original 'y'
};