// High-Resolution Photo Capture & Composite Processor

/**
 * Capture full-resolution composite photo from video stream
 */
export async function capturePhotoComposite({
  videoElement,
  isMirrored,
  activeColorFilter,
  activeCuteFilter,
  faceData,
  aspectRatio = '4-3',
  aspectCrop = null,
  addWatermark = true
}) {
  if (!videoElement || videoElement.videoWidth === 0) {
    throw new Error('Camera video stream is not ready');
  }

  const vWidth = videoElement.videoWidth;
  const vHeight = videoElement.videoHeight;

  // Determine crop dimensions based on aspect ratio
  let targetWidth = vWidth;
  let targetHeight = vHeight;
  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = vWidth;
  let sourceHeight = vHeight;

  if (aspectRatio === '1-1') {
    const minDim = Math.min(vWidth, vHeight);
    sourceX = (vWidth - minDim) / 2;
    sourceY = (vHeight - minDim) / 2;
    sourceWidth = minDim;
    sourceHeight = minDim;
    targetWidth = minDim;
    targetHeight = minDim;
  } else if (aspectRatio === '4-3') {
    // 4:3 crop
    const targetAspect = 4 / 3;
    const currentAspect = vWidth / vHeight;
    if (currentAspect > targetAspect) {
      sourceWidth = vHeight * targetAspect;
      sourceX = (vWidth - sourceWidth) / 2;
    } else {
      sourceHeight = vWidth / targetAspect;
      sourceY = (vHeight - sourceHeight) / 2;
    }
    targetWidth = Math.round(sourceWidth);
    targetHeight = Math.round(sourceHeight);
  } else if (aspectRatio === '16-9') {
    // 16:9 crop
    const targetAspect = 16 / 9;
    const currentAspect = vWidth / vHeight;
    if (currentAspect > targetAspect) {
      sourceWidth = vHeight * targetAspect;
      sourceX = (vWidth - sourceWidth) / 2;
    } else {
      sourceHeight = vWidth / targetAspect;
      sourceY = (vHeight - sourceHeight) / 2;
    }
    targetWidth = Math.round(sourceWidth);
    targetHeight = Math.round(sourceHeight);
  }

  // Create high-res canvas
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  // 1. Draw base video frame with mirror & filter
  ctx.save();
  if (isMirrored) {
    ctx.translate(targetWidth, 0);
    ctx.scale(-1, 1);
  }

  // Apply CSS color grade filter
  if (activeColorFilter && activeColorFilter.cssFilter && activeColorFilter.cssFilter !== 'none') {
    ctx.filter = activeColorFilter.cssFilter;
  }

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

  // 2. Apply custom canvas filter effects (vignettes, gradients)
  if (activeColorFilter && activeColorFilter.applyCanvas) {
    ctx.save();
    activeColorFilter.applyCanvas(ctx, targetWidth, targetHeight);
    ctx.restore();
  }

  // 3. Render Cute AR filter layer if active
  if (activeCuteFilter && activeCuteFilter.id !== 'none' && faceData) {
    await renderCuteFilterOnCanvas(ctx, activeCuteFilter.id, faceData, targetWidth, targetHeight);
  }

  // 4. Subtle Pro Camera Watermark / Timestamp Stamp
  if (addWatermark) {
    drawProWatermark(ctx, targetWidth, targetHeight);
  }

  // Generate high-resolution JPEG
  const dataUrl = canvas.toDataURL('image/jpeg', 0.96);

  // Generate fast thumbnail for gallery button
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 120;
  thumbCanvas.height = 120;
  const thumbCtx = thumbCanvas.getContext('2d');
  thumbCtx.drawImage(canvas, 0, 0, targetWidth, targetHeight, 0, 0, 120, 120);
  const thumbUrl = thumbCanvas.toDataURL('image/jpeg', 0.85);

  return {
    id: `snap_${Date.now()}`,
    dataUrl,
    thumbUrl,
    width: targetWidth,
    height: targetHeight,
    timestamp: new Date().toISOString(),
    filterName: activeColorFilter ? activeColorFilter.name : 'Original',
    cuteFilterName: activeCuteFilter ? activeCuteFilter.name : 'None'
  };
}

/**
 * Render Cute AR Filter Graphics directly onto canvas
 */
async function renderCuteFilterOnCanvas(ctx, filterId, face, width, height) {
  ctx.save();

  const px = (norm) => ({
    x: norm.x * width,
    y: norm.y * height
  });

  const forehead = px(face.forehead);
  const nose = px(face.noseTip);
  const eyesCenter = px(face.eyesCenter);
  const leftCheek = px(face.leftCheek);
  const rightCheek = px(face.rightCheek);
  const mouth = px(face.mouthCenter);

  const faceW = face.faceWidth * width;
  const eyeDist = Math.max(face.eyeDistance * width, 40);
  const rot = face.angle;

  // 🐶 DOG FILTER
  if (filterId === 'dog') {
    // Left ear
    ctx.save();
    ctx.translate(forehead.x - faceW * 0.38, forehead.y - faceW * 0.18);
    ctx.rotate(rot - 0.3);
    ctx.fillStyle = '#8d5b32';
    ctx.strokeStyle = '#5c3818';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-faceW * 0.25, -faceW * 0.25, -faceW * 0.45, faceW * 0.1, -faceW * 0.35, faceW * 0.6);
    ctx.bezierCurveTo(-faceW * 0.25, faceW * 0.9, -faceW * 0.05, faceW * 0.7, 0, faceW * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Inner ear
    ctx.fillStyle = '#e29578';
    ctx.beginPath();
    ctx.ellipse(-faceW * 0.18, faceW * 0.35, faceW * 0.1, faceW * 0.22, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Right ear
    ctx.save();
    ctx.translate(forehead.x + faceW * 0.38, forehead.y - faceW * 0.18);
    ctx.rotate(rot + 0.3);
    ctx.fillStyle = '#8d5b32';
    ctx.strokeStyle = '#5c3818';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(faceW * 0.25, -faceW * 0.25, faceW * 0.45, faceW * 0.1, faceW * 0.35, faceW * 0.6);
    ctx.bezierCurveTo(faceW * 0.25, faceW * 0.9, faceW * 0.05, faceW * 0.7, 0, faceW * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Inner ear
    ctx.fillStyle = '#e29578';
    ctx.beginPath();
    ctx.ellipse(faceW * 0.18, faceW * 0.35, faceW * 0.1, faceW * 0.22, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Nose
    ctx.save();
    ctx.translate(nose.x, nose.y);
    ctx.rotate(rot);
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(0, 0, faceW * 0.11, faceW * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.ellipse(-faceW * 0.03, -faceW * 0.025, faceW * 0.03, faceW * 0.015, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Tongue
    ctx.save();
    ctx.translate(mouth.x, mouth.y + faceW * 0.04);
    ctx.rotate(rot);
    ctx.fillStyle = '#fb7185';
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, faceW * 0.06, faceW * 0.08, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 🕶️ SUNGLASSES FILTER
  if (filterId === 'sunglasses') {
    ctx.save();
    ctx.translate(eyesCenter.x, eyesCenter.y);
    ctx.rotate(rot);

    // Bridge
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = eyeDist * 0.09;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -eyeDist * 0.05, eyeDist * 0.25, Math.PI * 0.8, Math.PI * 0.2, true);
    ctx.stroke();

    // Left lens
    ctx.fillStyle = '#0f0f12';
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = eyeDist * 0.06;
    drawRoundedRect(ctx, -eyeDist * 0.95, -eyeDist * 0.3, eyeDist * 0.85, eyeDist * 0.65, eyeDist * 0.18);
    ctx.fill();
    ctx.stroke();

    // White shine
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = eyeDist * 0.06;
    ctx.beginPath();
    ctx.moveTo(-eyeDist * 0.85, -eyeDist * 0.2);
    ctx.lineTo(-eyeDist * 0.65, eyeDist * 0.2);
    ctx.stroke();

    // Right lens
    ctx.fillStyle = '#0f0f12';
    drawRoundedRect(ctx, eyeDist * 0.1, -eyeDist * 0.3, eyeDist * 0.85, eyeDist * 0.65, eyeDist * 0.18);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.moveTo(eyeDist * 0.2, -eyeDist * 0.2);
    ctx.lineTo(eyeDist * 0.4, eyeDist * 0.2);
    ctx.stroke();

    ctx.restore();
  }

  // 🌸 FLOWER CROWN
  if (filterId === 'flowercrown') {
    ctx.save();
    ctx.translate(forehead.x, forehead.y - faceW * 0.15);
    ctx.rotate(rot);

    // Green vine
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.quadraticCurveTo(0, -30, faceW * 0.52, 15);
    ctx.moveTo(-faceW * 0.52, 15);
    ctx.quadraticCurveTo(0, -30, faceW * 0.52, 15);
    ctx.stroke();

    // Central pink flower
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, -20, faceW * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe4e6';
    ctx.beginPath();
    ctx.arc(0, -20, faceW * 0.04, 0, Math.PI * 2);
    ctx.fill();

    // Peach roses
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(-faceW * 0.22, -12, faceW * 0.075, 0, Math.PI * 2);
    ctx.arc(faceW * 0.22, -12, faceW * 0.075, 0, Math.PI * 2);
    ctx.fill();

    // White daisies
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-faceW * 0.4, 0, faceW * 0.065, 0, Math.PI * 2);
    ctx.arc(faceW * 0.4, 0, faceW * 0.065, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-faceW * 0.4, 0, faceW * 0.03, 0, Math.PI * 2);
    ctx.arc(faceW * 0.4, 0, faceW * 0.03, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 🐱 KAWAII KITTY
  if (filterId === 'cat') {
    // Left ear
    ctx.save();
    ctx.translate(forehead.x - faceW * 0.32, forehead.y - faceW * 0.22);
    ctx.rotate(rot - 0.35);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-faceW * 0.24, -faceW * 0.38);
    ctx.lineTo(-faceW * 0.04, -faceW * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.moveTo(-faceW * 0.05, -faceW * 0.06);
    ctx.lineTo(-faceW * 0.2, -faceW * 0.32);
    ctx.lineTo(-faceW * 0.08, -faceW * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Right ear
    ctx.save();
    ctx.translate(forehead.x + faceW * 0.32, forehead.y - faceW * 0.22);
    ctx.rotate(rot + 0.35);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(faceW * 0.24, -faceW * 0.38);
    ctx.lineTo(faceW * 0.04, -faceW * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.moveTo(faceW * 0.05, -faceW * 0.06);
    ctx.lineTo(faceW * 0.2, -faceW * 0.32);
    ctx.lineTo(faceW * 0.08, -faceW * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Pink heart nose
    ctx.save();
    ctx.translate(nose.x, nose.y);
    ctx.rotate(rot);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(0, 0, faceW * 0.045, faceW * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Whiskers Left & Right
    ctx.save();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    // Left
    ctx.beginPath();
    ctx.moveTo(leftCheek.x - faceW * 0.05, leftCheek.y - 10);
    ctx.lineTo(leftCheek.x - faceW * 0.32, leftCheek.y - 25);
    ctx.moveTo(leftCheek.x - faceW * 0.05, leftCheek.y);
    ctx.lineTo(leftCheek.x - faceW * 0.35, leftCheek.y);
    ctx.moveTo(leftCheek.x - faceW * 0.05, leftCheek.y + 10);
    ctx.lineTo(leftCheek.x - faceW * 0.32, leftCheek.y + 25);
    // Right
    ctx.moveTo(rightCheek.x + faceW * 0.05, rightCheek.y - 10);
    ctx.lineTo(rightCheek.x + faceW * 0.32, rightCheek.y - 25);
    ctx.moveTo(rightCheek.x + faceW * 0.05, rightCheek.y);
    ctx.lineTo(rightCheek.x + faceW * 0.35, rightCheek.y);
    ctx.moveTo(rightCheek.x + faceW * 0.05, rightCheek.y + 10);
    ctx.lineTo(rightCheek.x + faceW * 0.32, rightCheek.y + 25);
    ctx.stroke();
    ctx.restore();
  }

  // 💖 HEARTS & BLUSH
  if (filterId === 'hearts') {
    // Left & Right rosy blush
    [leftCheek, rightCheek].forEach((chk) => {
      const g = ctx.createRadialGradient(chk.x, chk.y, 0, chk.x, chk.y, faceW * 0.16);
      g.addColorStop(0, 'rgba(244, 63, 94, 0.55)');
      g.addColorStop(0.6, 'rgba(251, 113, 133, 0.2)');
      g.addColorStop(1, 'rgba(251, 113, 133, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(chk.x, chk.y, faceW * 0.16, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // 👑 ROYAL GOLDEN CROWN
  if (filterId === 'crown') {
    ctx.save();
    ctx.translate(forehead.x, forehead.y - faceW * 0.28);
    ctx.rotate(rot);

    const grad = ctx.createLinearGradient(-faceW * 0.5, 0, faceW * 0.5, 0);
    grad.addColorStop(0, '#fde047');
    grad.addColorStop(0.5, '#eab308');
    grad.addColorStop(1, '#ca8a04');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-faceW * 0.45, 0);
    ctx.lineTo(-faceW * 0.52, -faceW * 0.35);
    ctx.lineTo(-faceW * 0.22, -faceW * 0.18);
    ctx.lineTo(0, -faceW * 0.48);
    ctx.lineTo(faceW * 0.22, -faceW * 0.18);
    ctx.lineTo(faceW * 0.52, -faceW * 0.35);
    ctx.lineTo(faceW * 0.45, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rubies
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -faceW * 0.48, faceW * 0.035, 0, Math.PI * 2);
    ctx.arc(-faceW * 0.52, -faceW * 0.35, faceW * 0.028, 0, Math.PI * 2);
    ctx.arc(faceW * 0.52, -faceW * 0.35, faceW * 0.028, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draw subtle professional camera watermark & timestamp
 */
function drawProWatermark(ctx, width, height) {
  ctx.save();
  const dateStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).toUpperCase();
  const timeStr = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  const fontSize = Math.max(Math.round(height * 0.018), 12);
  ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1;

  // Bottom left pro tag
  ctx.fillText('LUMINA PRO', width * 0.04, height * 0.96);

  // Bottom right timestamp
  const stamp = `${dateStr} ${timeStr}`;
  const metrics = ctx.measureText(stamp);
  ctx.fillText(stamp, width * 0.96 - metrics.width, height * 0.96);

  ctx.restore();
}

/**
 * Utility to draw rounded rectangle on canvas
 */
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Post-capture adjustment processor (Brightness, Contrast, Saturation, Warmth, Vignette)
 */
export function applyPhotoAdjustments(baseDataUrl, adjustments) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');

      const {
        brightness = 100,
        contrast = 100,
        saturation = 100,
        warmth = 0,
        vignette = 0
      } = adjustments;

      // Filter string
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
      ctx.drawImage(img, 0, 0);

      // Warmth tint
      if (warmth !== 0) {
        ctx.save();
        ctx.globalCompositeOperation = warmth > 0 ? 'color-dodge' : 'color-burn';
        ctx.fillStyle = warmth > 0
          ? `rgba(251, 146, 60, ${Math.abs(warmth) * 0.003})`
          : `rgba(59, 130, 246, ${Math.abs(warmth) * 0.003})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      // Vignette
      if (vignette > 0) {
        ctx.save();
        const maxR = Math.min(canvas.width, canvas.height) * 0.85;
        const g = ctx.createRadialGradient(
          canvas.width / 2, canvas.height / 2, maxR * 0.4,
          canvas.width / 2, canvas.height / 2, maxR
        );
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, `rgba(0,0,0,${vignette * 0.007})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      resolve(canvas.toDataURL('image/jpeg', 0.96));
    };
    img.src = baseDataUrl;
  });
}
