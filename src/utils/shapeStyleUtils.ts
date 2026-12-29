export const recolorShapeDataUrl = (
  dataUrl: string,
  newColorHex: string
): Promise<string> => {
  return new Promise((resolve) => {
    if (!dataUrl || !newColorHex) {
      resolve(dataUrl);
      return;
    }
    const hex = newColorHex.replace('#', '');
    if (hex.length !== 6) {
      resolve(dataUrl);
      return;
    }
    const tr = parseInt(hex.slice(0, 2), 16);
    const tg = parseInt(hex.slice(2, 4), 16);
    const tb = parseInt(hex.slice(4, 6), 16);
    if (Number.isNaN(tr) || Number.isNaN(tg) || Number.isNaN(tb)) {
      resolve(dataUrl);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width || 120;
        const h = img.naturalHeight || img.height || 120;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const d = imageData.data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] > 8) {
            d[i] = tr;
            d[i + 1] = tg;
            d[i + 2] = tb;
          }
        }
        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
};
