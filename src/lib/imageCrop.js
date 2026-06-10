export function cropImage(imageSrc, {
  cropWidth,
  cropHeight,
  outputWidth,
  outputHeight,
  zoom,
  offsetX,
  offsetY,
  clipShape = 'rect',
}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const baseScale = Math.max(cropWidth / img.naturalWidth, cropHeight / img.naturalHeight);
      const scale = baseScale * zoom;
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const left = cropWidth / 2 + offsetX - drawW / 2;
      const top = cropHeight / 2 + offsetY - drawH / 2;
      const ratioX = outputWidth / cropWidth;
      const ratioY = outputHeight / cropHeight;

      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const ctx = canvas.getContext('2d');
      if (clipShape === 'circle') {
        const r = Math.min(outputWidth, outputHeight) / 2;
        ctx.beginPath();
        ctx.arc(outputWidth / 2, outputHeight / 2, r, 0, Math.PI * 2);
        ctx.clip();
      }
      ctx.drawImage(img, left * ratioX, top * ratioY, drawW * ratioX, drawH * ratioY);
      resolve(canvas.toDataURL('image/jpeg', clipShape === 'circle' ? 0.9 : 0.88));
    };
    img.onerror = reject;
    img.src = imageSrc;
  });
}

/** 压缩图片以节省 localStorage 空间 */
export function compressImage(dataUrl, maxWidth = 960, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.naturalWidth);
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

export function getCoverTransform(imgW, imgH, cropW, cropH, zoom, offsetX, offsetY) {
  const baseScale = Math.max(cropW / imgW, cropH / imgH);
  const scale = baseScale * zoom;
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  return {
    baseScale,
    drawW,
    drawH,
    left: cropW / 2 + offsetX - drawW / 2,
    top: cropH / 2 + offsetY - drawH / 2,
  };
}

export function clampCropOffset(imgW, imgH, cropW, cropH, baseScale, zoom, x, y) {
  const w = imgW * baseScale * zoom;
  const h = imgH * baseScale * zoom;
  const maxX = Math.max(0, (w - cropW) / 2);
  const maxY = Math.max(0, (h - cropH) / 2);
  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y)),
  };
}

// 主页顶栏背景比例：宽 390 × 高 144 (h-36)
export const PROFILE_BG_RATIO = 390 / 144;
export const BG_CROP_WIDTH = 320;
export const BG_CROP_HEIGHT = Math.round(BG_CROP_WIDTH / PROFILE_BG_RATIO);
export const BG_OUTPUT_WIDTH = 780;
export const BG_OUTPUT_HEIGHT = 288;

/** 裁切场景预设：头像 / 主页背景 / 物品照片 / 食谱主图 */
export const CROP_PRESETS = {
  avatar: {
    title: '裁切头像',
    hint: '圆形头像，拖动调整位置，滑块缩放大小',
    cropWidth: 280,
    cropHeight: 280,
    outputWidth: 256,
    outputHeight: 256,
    clipShape: 'circle',
    mask: 'circle',
    previewWidth: 56,
    previewHeight: 56,
    previewRound: true,
  },
  background: {
    title: '裁切背景',
    hint: '宽屏背景比例，拖动与缩放后确定',
    cropWidth: BG_CROP_WIDTH,
    cropHeight: BG_CROP_HEIGHT,
    outputWidth: BG_OUTPUT_WIDTH,
    outputHeight: BG_OUTPUT_HEIGHT,
    clipShape: 'rect',
    mask: 'rect',
    previewWidth: 160,
    previewHeight: Math.round(160 / PROFILE_BG_RATIO),
    previewRound: false,
  },
  item: {
    title: '裁切物品照片',
    hint: '4:3 物品展示比例，拖动与缩放后确定',
    cropWidth: 280,
    cropHeight: 210,
    outputWidth: 640,
    outputHeight: 480,
    clipShape: 'rect',
    mask: 'rect',
    previewWidth: 96,
    previewHeight: 72,
    previewRound: false,
  },
  recipe: {
    title: '裁切食谱主图',
    hint: '5:4 食谱封面比例，拖动与缩放后确定',
    cropWidth: 280,
    cropHeight: 224,
    outputWidth: 800,
    outputHeight: 640,
    clipShape: 'rect',
    mask: 'rect',
    previewWidth: 112,
    previewHeight: 90,
    previewRound: false,
  },
};

export function getCropPreset(variant = 'background') {
  return CROP_PRESETS[variant] || CROP_PRESETS.background;
}

export function cropImageToAvatar(imageSrc, { zoom, offsetX, offsetY }) {
  const p = CROP_PRESETS.avatar;
  return cropImage(imageSrc, {
    cropWidth: p.cropWidth,
    cropHeight: p.cropHeight,
    outputWidth: p.outputWidth,
    outputHeight: p.outputHeight,
    zoom,
    offsetX,
    offsetY,
    clipShape: p.clipShape,
  });
}
