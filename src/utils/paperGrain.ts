let cachedGrainUrl: string | null = null;

/**
 * Generates a subtle, tileable archival paper-grain PNG data URL so the texture
 * renders reliably both in the browser and inside html2canvas 2x exports.
 */
export function getPaperGrainDataUrl(): string {
  if (cachedGrainUrl) {
    return cachedGrainUrl;
  }
  if (typeof document === 'undefined') {
    return '';
  }

  const size = 160;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return '';
  }

  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Deterministic PRNG for consistent archival fiber texture
  let seed = 1897421;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < data.length; i += 4) {
    const r = nextRand();
    if (r < 0.36) {
      // Subtle warm charcoal mineral fleck
      data[i] = 42;
      data[i + 1] = 41;
      data[i + 2] = 39;
      data[i + 3] = Math.floor(nextRand() * 14) + 4;
    } else if (r > 0.78) {
      // Soft cotton highlight speck
      data[i] = 255;
      data[i + 1] = 253;
      data[i + 2] = 248;
      data[i + 3] = Math.floor(nextRand() * 18) + 6;
    } else {
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
      data[i + 3] = 0;
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedGrainUrl = canvas.toDataURL('image/png');
  return cachedGrainUrl;
}
