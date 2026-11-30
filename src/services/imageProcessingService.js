import { getFilterById, buildCssFilter, applyFilterOverlay } from '../constants/filters';

let imageSegmenter = null;

/**
 * Lazy-load MediaPipe Selfie Segmenter for real AI Portrait Blur & Background Replacement
 */
export async function initBackgroundSegmenter() {
  if (imageSegmenter) return imageSegmenter;
  try {
    const { FilesetResolver, ImageSegmenter } = await import('@mediapipe/tasks-vision');
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
    );
    imageSegmenter = await ImageSegmenter.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite',
        delegate: 'GPU'
      },
      runningMode: 'IMAGE',
      outputCategoryMask: true
    });
    return imageSegmenter;
  } catch (err) {
    console.warn('MediaPipe ImageSegmenter unavailable:', err);
    return null;
  }
}

/**
 * Analyze image histogram for intelligent auto-correction & smart suggestions
 */
export function analyzeImageStats(imgElement) {
  const canvas = document.createElement('canvas');
  const w = 160;
  const h = Math.round((imgElement.height / imgElement.width) * w) || 120;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(imgElement, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  let totalLuma = 0;
  let minLuma = 255;
  let maxLuma = 0;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  const count = data.length / 4;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    totalLuma += luma;
    if (luma < minLuma) minLuma = luma;
    if (luma > maxLuma) maxLuma = luma;
    rSum += r;
    gSum += g;
    bSum += b;
  }

  const avgLuma = totalLuma / count;
  const dynamicRange = maxLuma - minLuma;
  const avgR = rSum / count;
  const avgB = bSum / count;

  const suggestions = [];
  if (avgLuma < 85) suggestions.push('Image is underexposed — boost Brightness & Shadows');
  if (avgLuma > 195) suggestions.push('Highlights are bright — lower Exposure slightly');
  if (dynamicRange < 120) suggestions.push('Low contrast detected — increase Contrast & Clarity');
  if (avgB - avgR > 22) suggestions.push('Cool color cast — warm up Temperature');
  if (suggestions.length === 0) suggestions.push('Exposure & color balance look well-proportioned!');

  return {
    avgLuma: Math.round(avgLuma),
    dynamicRange: Math.round(dynamicRange),
    recommendedBrightness: avgLuma < 90 ? 116 : avgLuma > 190 ? 92 : 102,
    recommendedContrast: dynamicRange < 140 ? 118 : 106,
    recommendedSaturation: 112,
    recommendedWarmth: avgB - avgR > 18 ? 14 : 0,
    suggestions
  };
}

/**
 * Apply AI Portrait Background Blur or Replacement using MediaPipe Selfie Segmenter
 * Falls back to radial center-focus blur if segmenter model cannot be loaded offline
 */
export async function applyAIBackgroundEffect(sourceDataUrl, mode = 'blur', bgColor = '#0f172a') {
  const img = await loadImage(sourceDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');

  const segmenter = await initBackgroundSegmenter();

  if (segmenter) {
    try {
      const result = segmenter.segment(img);
      const mask = result.categoryMask.getAsUint8Array();

      // Draw background layer
      if (mode === 'blur') {
        ctx.filter = 'blur(14px)';
        ctx.drawImage(img, 0, 0);
        ctx.filter = 'none';
      } else if (mode === 'replace') {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (mode === 'transparent') {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      // Extract foreground person using mask
      const fgCanvas = document.createElement('canvas');
      fgCanvas.width = img.width;
      fgCanvas.height = img.height;
      const fgCtx = fgCanvas.getContext('2d');
      fgCtx.drawImage(img, 0, 0);
      const fgData = fgCtx.getImageData(0, 0, img.width, img.height);
      const pixels = fgData.data;

      for (let i = 0; i < mask.length; i++) {
        // category 0 is background in selfie_segmenter
        if (mask[i] === 0) {
          pixels[i * 4 + 3] = 0;
        }
      }
      fgCtx.putImageData(fgData, 0, 0);
      ctx.drawImage(fgCanvas, 0, 0);

      return {
        dataUrl: canvas.toDataURL('image/png'),
        usedModel: true
      };
    } catch (err) {
      console.warn('Segmentation failed, using radial fallback:', err);
    }
  }

  // Fallback for offline/unsupported WebGL: radial portrait depth-of-field blur
  ctx.filter = 'blur(10px)';
  ctx.drawImage(img, 0, 0);
  ctx.filter = 'none';

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(img.width / 2, img.height * 0.45, img.width * 0.34, img.height * 0.42, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(img, 0, 0);
  ctx.restore();

  return {
    dataUrl: canvas.toDataURL('image/png'),
    usedModel: false
  };
}

/**
 * Full Non-Destructive Photo Editor & Export Pipeline
 */
export async function renderEditedPhoto(sourceDataUrl, editState, exportOptions = {}) {
  const img = await loadImage(sourceDataUrl);
  const {
    rotate = 0,
    straighten = 0,
    flipH = false,
    flipV = false,
    cropRatio = 'original',
    filterId = 'original',
    filterIntensity = 100,
    adjustments = {},
    beauty = {},
    frame = 'none',
    watermark = false,
    dateStamp = false,
    textLayers = [],
    stickerLayers = [],
    drawPaths = []
  } = editState;

  const isRotated90 = rotate === 90 || rotate === 270;
  const baseW = isRotated90 ? img.height : img.width;
  const baseH = isRotated90 ? img.width : img.height;

  // Determine crop dimensions
  let outW = baseW;
  let outH = baseH;
  if (cropRatio !== 'original') {
    const [rw, rh] = cropRatio.split(':').map(Number);
    const targetRatio = rw / rh;
    const currentRatio = baseW / baseH;
    if (currentRatio > targetRatio) {
      outW = Math.round(baseH * targetRatio);
    } else {
      outH = Math.round(baseW / targetRatio);
    }
  }

  // Optional custom export dimension scaling
  if (exportOptions.maxWidth && outW > exportOptions.maxWidth) {
    const scale = exportOptions.maxWidth / outW;
    outW = Math.round(outW * scale);
    outH = Math.round(outH * scale);
  }

  // Frame padding
  const pad = frame === 'polaroid' ? Math.round(outW * 0.06) : frame === 'minimal' ? Math.round(outW * 0.03) : 0;
  const bottomPad = frame === 'polaroid' ? Math.round(outW * 0.16) : pad;

  const canvas = document.createElement('canvas');
  canvas.width = outW + pad * 2;
  canvas.height = outH + pad + bottomPad;
  const ctx = canvas.getContext('2d');

  // Frame Background
  if (frame === 'polaroid' || frame === 'minimal') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (frame === 'film') {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, outW, outH);
  ctx.clip();

  // Build composite CSS filter from preset + adjustments + beauty
  const preset = getFilterById(filterId);
  const presetCss = buildCssFilter(preset, filterIntensity);

  const bright = (adjustments.brightness ?? 100) + (adjustments.exposure ?? 0) * 0.8 + (beauty.faceBrighten ?? 0) * 0.25;
  const contr = (adjustments.contrast ?? 100) + (adjustments.clarity ?? 0) * 0.35 - (adjustments.fade ?? 0) * 0.25;
  const sat = (adjustments.saturation ?? 100) + (adjustments.vibrance ?? 0) * 0.5;
  const blurVal = (adjustments.blur ?? 0) * 0.12;

  const adjCss = `brightness(${bright.toFixed(1)}%) contrast(${contr.toFixed(1)}%) saturate(${sat.toFixed(1)}%)${blurVal > 0 ? ` blur(${blurVal.toFixed(1)}px)` : ''}`;
  ctx.filter = presetCss !== 'none' ? `${presetCss} ${adjCss}` : adjCss;

  // Transform & draw image
  ctx.translate(pad + outW / 2, pad + outH / 2);
  ctx.rotate(((rotate + straighten) * Math.PI) / 180);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

  const scaleFactor = Math.max(outW / baseW, outH / baseH) * (straighten !== 0 ? 1.15 : 1);
  ctx.drawImage(
    img,
    (-img.width * scaleFactor) / 2,
    (-img.height * scaleFactor) / 2,
    img.width * scaleFactor,
    img.height * scaleFactor
  );
  ctx.restore();

  // Apply filter overlay
  ctx.save();
  ctx.translate(pad, pad);
  applyFilterOverlay(ctx, preset, outW, outH, filterIntensity);

  // Temperature & Tint
  const temp = adjustments.temperature ?? 0;
  if (temp !== 0) {
    ctx.fillStyle = temp > 0 ? `rgba(251, 146, 60, ${Math.abs(temp) * 0.0035})` : `rgba(56, 189, 248, ${Math.abs(temp) * 0.0035})`;
    ctx.fillRect(0, 0, outW, outH);
  }
  const tint = adjustments.tint ?? 0;
  if (tint !== 0) {
    ctx.fillStyle = tint > 0 ? `rgba(236, 72, 153, ${Math.abs(tint) * 0.003})` : `rgba(16, 185, 129, ${Math.abs(tint) * 0.003})`;
    ctx.fillRect(0, 0, outW, outH);
  }

  // Soft Glow / Beauty Skin Smooth bloom
  const glow = (beauty.softGlow ?? 0) + (beauty.skinSmooth ?? 0) * 0.5;
  if (glow > 0) {
    ctx.globalAlpha = Math.min(0.32, glow * 0.003);
    ctx.filter = 'blur(8px)';
    ctx.drawImage(canvas, pad, pad, outW, outH, 0, 0, outW, outH);
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
  }

  // Vignette
  const vig = adjustments.vignette ?? 0;
  if (vig > 0) {
    const r = Math.min(outW, outH) * 0.85;
    const g = ctx.createRadialGradient(outW / 2, outH / 2, r * 0.35, outW / 2, outH / 2, r);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${(vig * 0.0075).toFixed(2)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, outW, outH);
  }

  // Freehand Draw Paths
  for (const path of drawPaths) {
    if (!path.points || path.points.length < 2) continue;
    ctx.strokeStyle = path.color || '#f59e0b';
    ctx.lineWidth = (path.width || 4) * (outW / 600);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(path.points[0].x * outW, path.points[0].y * outH);
    for (let i = 1; i < path.points.length; i++) {
      ctx.lineTo(path.points[i].x * outW, path.points[i].y * outH);
    }
    ctx.stroke();
  }

  // Sticker Layers
  for (const st of stickerLayers) {
    ctx.save();
    ctx.translate(st.x * outW, st.y * outH);
    ctx.rotate(((st.rotation || 0) * Math.PI) / 180);
    const sz = (st.size || 48) * (outW / 600);
    ctx.font = `${sz}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.emoji, 0, 0);
    ctx.restore();
  }

  // Text Layers
  for (const tl of textLayers) {
    ctx.save();
    ctx.translate(tl.x * outW, tl.y * outH);
    ctx.rotate(((tl.rotation || 0) * Math.PI) / 180);
    const fSize = (tl.fontSize || 32) * (outW / 600);
    ctx.font = `700 ${fSize}px ${tl.fontFamily || '"Plus Jakarta Sans", sans-serif'}`;
    ctx.fillStyle = tl.color || '#ffffff';
    ctx.textAlign = tl.align || 'center';
    ctx.textBaseline = 'middle';
    if (tl.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
    }
    ctx.fillText(tl.text, 0, 0);
    ctx.restore();
  }

  // Neon Frame border
  if (frame === 'neon') {
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = Math.max(6, outW * 0.015);
    ctx.strokeRect(0, 0, outW, outH);
  }

  // Watermark & Date Stamp
  if (watermark || dateStamp) {
    const fSize = Math.max(13, Math.round(outH * 0.022));
    ctx.font = `600 ${fSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 4;
    if (watermark) {
      ctx.fillText('SNAPSTUDIO PRO', outW * 0.035, outH * 0.96);
    }
    if (dateStamp) {
      const ds = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' });
      const m = ctx.measureText(ds);
      ctx.fillText(ds, outW * 0.965 - m.width, outH * 0.96);
    }
  }

  ctx.restore();

  const format = exportOptions.format || 'image/jpeg';
  const quality = exportOptions.quality !== undefined ? exportOptions.quality : 0.95;

  return {
    dataUrl: canvas.toDataURL(format, quality),
    width: canvas.width,
    height: canvas.height
  };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
