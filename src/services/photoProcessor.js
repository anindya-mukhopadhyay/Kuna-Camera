import { getFilterById, buildCssFilter, applyFilterOverlay } from '../constants/filters';
import { renderARFiltersOnCanvas } from './arRenderer';

/**
 * Capture full-resolution composite photo from video stream
 */
export async function capturePhotoComposite({
  videoElement,
  isMirrored,
  activeColorFilter,
  filterIntensity = 100,
  activeCuteFilter,
  facesData,
  aspectRatio = '4-3',
  addWatermark = true,
  mode = 'photo'
}) {
  if (!videoElement || videoElement.videoWidth === 0) {
    throw new Error('Camera video stream is not ready');
  }

  const vWidth = videoElement.videoWidth;
  const vHeight = videoElement.videoHeight;

  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = vWidth;
  let sourceHeight = vHeight;

  const ratioMap = {
    '1-1': 1,
    '3-4': 3 / 4,
    '4-3': 4 / 3,
    '9-16': 9 / 16,
    '16-9': 16 / 9
  };

  const effectiveRatio = mode === 'panorama' ? 21 / 9 : ratioMap[aspectRatio];

  if (effectiveRatio) {
    const targetAspect = effectiveRatio;
    const currentAspect = vWidth / vHeight;
    if (currentAspect > targetAspect) {
      sourceWidth = vHeight * targetAspect;
      sourceX = (vWidth - sourceWidth) / 2;
    } else {
      sourceHeight = vWidth / targetAspect;
      sourceY = (vHeight - sourceHeight) / 2;
    }
  }

  // Macro mode: 1.28x digital close-up crop
  if (mode === 'macro') {
    const zoom = 1.28;
    const zoomedW = sourceWidth / zoom;
    const zoomedH = sourceHeight / zoom;
    sourceX += (sourceWidth - zoomedW) / 2;
    sourceY += (sourceHeight - zoomedH) / 2;
    sourceWidth = zoomedW;
    sourceHeight = zoomedH;
  }

  const targetWidth = Math.round(sourceWidth);
  const targetHeight = Math.round(sourceHeight);

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  ctx.save();
  if (isMirrored) {
    ctx.translate(targetWidth, 0);
    ctx.scale(-1, 1);
  }

  const preset = typeof activeColorFilter === 'string'
    ? getFilterById(activeColorFilter)
    : activeColorFilter;
  const cssFilterStr = buildCssFilter(preset, filterIntensity);

  // Mode-specific authentic optical/tonal treatments
  let modeCss = '';
  if (mode === 'night') modeCss = ' brightness(1.18) contrast(1.08)';
  else if (mode === 'beauty') modeCss = ' brightness(1.06) saturate(1.08)';
  else if (mode === 'macro') modeCss = ' contrast(1.12) saturate(1.1)';

  ctx.filter = cssFilterStr !== 'none' ? `${cssFilterStr}${modeCss}` : (modeCss.trim() || 'none');

  ctx.drawImage(
    videoElement,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    targetWidth,
    targetHeight
  );
  ctx.restore();

  // Portrait mode depth blur around center subject
  if (mode === 'portrait') {
    ctx.save();
    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = targetWidth;
    bgCanvas.height = targetHeight;
    const bgCtx = bgCanvas.getContext('2d');
    bgCtx.filter = 'blur(8px)';
    bgCtx.drawImage(canvas, 0, 0);

    // Composite blurred outer ring over sharp center
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = targetWidth;
    maskCanvas.height = targetHeight;
    const mCtx = maskCanvas.getContext('2d');
    mCtx.drawImage(bgCanvas, 0, 0);
    mCtx.globalCompositeOperation = 'destination-out';
    const grad = mCtx.createRadialGradient(
      targetWidth / 2, targetHeight * 0.45, Math.min(targetWidth, targetHeight) * 0.25,
      targetWidth / 2, targetHeight * 0.45, Math.min(targetWidth, targetHeight) * 0.58
    );
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    mCtx.fillStyle = grad;
    mCtx.fillRect(0, 0, targetWidth, targetHeight);

    ctx.drawImage(maskCanvas, 0, 0);
    ctx.restore();
  }

  // Apply filter overlay
  applyFilterOverlay(ctx, preset, targetWidth, targetHeight, filterIntensity);

  // Render Cute AR filter layer if active
  const arId = typeof activeCuteFilter === 'string' ? activeCuteFilter : activeCuteFilter?.id;
  if (arId && arId !== 'none' && facesData) {
    renderARFiltersOnCanvas(ctx, arId, facesData, targetWidth, targetHeight);
  }

  // Subtle Pro Camera Watermark
  if (addWatermark) {
    ctx.save();
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    const fontSize = Math.max(Math.round(targetHeight * 0.018), 12);
    ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 4;
    ctx.fillText('SNAPSTUDIO PRO', targetWidth * 0.035, targetHeight * 0.96);
    const stamp = `${dateStr} ${timeStr}`;
    const metrics = ctx.measureText(stamp);
    ctx.fillText(stamp, targetWidth * 0.965 - metrics.width, targetHeight * 0.96);
    ctx.restore();
  }

  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);

  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 240;
  thumbCanvas.height = Math.round((targetHeight / targetWidth) * 240) || 180;
  thumbCanvas.getContext('2d').drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
  const thumbUrl = thumbCanvas.toDataURL('image/jpeg', 0.82);

  return {
    id: `snap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    dataUrl,
    thumbUrl,
    width: targetWidth,
    height: targetHeight,
    createdAt: new Date().toISOString(),
    isSelfie: isMirrored,
    hasAR: Boolean(arId && arId !== 'none'),
    filterName: preset ? preset.name : 'Original',
    arFilterName: activeCuteFilter?.name || (arId && arId !== 'none' ? arId : 'None'),
    metadata: {
      aspectRatio,
      mode
    }
  };
}
