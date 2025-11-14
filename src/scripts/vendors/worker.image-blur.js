// === image blur + grayscale helper combined ===

// Convert to grayscale
function convertToGrayscale(imageData, width, height) {
  const src = imageData.data;
  const dst = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < src.length; i += 4) {
    const avg = (src[i] + src[i + 1] + src[i + 2]) / 3;
    dst[i] = dst[i + 1] = dst[i + 2] = avg;
    dst[i + 3] = 255;
  }
  return new ImageData(dst, width, height);
}

// Simple Gaussian blur
function gaussianBlur(imageData, width, height, radius) {
  const kernel = [1, 2, 1, 2, 4, 2, 1, 2, 1];
  const kernelSum = 16;
  const src = imageData.data;
  const dst = new Uint8ClampedArray(src.length);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let r = 0, g = 0, b = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * width + (x + kx)) * 4;
          const w = kernel[(ky + 1) * 3 + (kx + 1)];
          r += src[idx] * w;
          g += src[idx + 1] * w;
          b += src[idx + 2] * w;
        }
      }
      const di = (y * width + x) * 4;
      dst[di] = r / kernelSum;
      dst[di + 1] = g / kernelSum;
      dst[di + 2] = b / kernelSum;
      dst[di + 3] = 255;
    }
  }
  return new ImageData(dst, width, height);
}

// === Worker message handling ===
self.addEventListener('message', function (e) {
  const data = e.data;
  if (data.blurRadius && data.dimensions && data.imageData) {
    const blurRadius = data.blurRadius;
    const height = data.dimensions.height;
    const width = data.dimensions.width;
    const originalData = data.imageData;

    const grayscale = convertToGrayscale(originalData, width, height);
    const blurred = gaussianBlur(grayscale, width, height, blurRadius);

    self.postMessage({
      status: 'success',
      value: blurred
    });
  } else {
    self.postMessage({
      status: 'error',
      value: false
    });
  }
});