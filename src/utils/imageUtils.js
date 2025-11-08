// Validates dataURL-like strings
export function isValidDataUrl(s) {
  return typeof s === "string" && s.startsWith("data:image/");
}

// Downscale + convert to JPEG (keeps PDF crisp, avoids blur)
export function downscaleToJpeg(dataUrl, maxW = 300, maxH = 300, quality = 0.9) {
  return new Promise((resolve) => {
    if (!isValidDataUrl(dataUrl)) return resolve(null);

    const img = new Image();
    img.onload = () => {
      let { width, height } = img;

      // keep aspect ratio
      const ratio = Math.min(maxW / width, maxH / height, 1);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      // better text/face quality
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);

      const out = canvas.toDataURL("image/jpeg", quality);
      resolve(out);
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

// One-call helper for PDF: returns a small, clean JPEG OR null
export async function preparePhotoForPdf(dataUrl) {
  if (!isValidDataUrl(dataUrl)) return null;
  // 300x300 is plenty for a 35x35mm passport box in A4
  return await downscaleToJpeg(dataUrl, 300, 300, 0.92);
}
