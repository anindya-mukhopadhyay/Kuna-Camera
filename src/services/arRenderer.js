// Unified Canvas AR Filter Renderer for High-Resolution Photo Export
// Supports multi-face arrays and all 25 AR effects

export function renderARFiltersOnCanvas(ctx, filterId, facesOrFace, width, height) {
  if (!filterId || filterId === 'none' || !facesOrFace) return;
  const faces = Array.isArray(facesOrFace) ? facesOrFace : [facesOrFace];

  // Global screen-wide creative effects (snow, confetti)
  if (filterId === 'snow') {
    drawSnowOnCanvas(ctx, width, height);
  } else if (filterId === 'confetti') {
    drawConfettiOnCanvas(ctx, width, height);
  }

  for (const face of faces) {
    if (!face) continue;
    drawSingleFaceAR(ctx, filterId, face, width, height);
  }
}

function drawSingleFaceAR(ctx, filterId, face, width, height) {
  ctx.save();
  const px = (norm) => ({ x: norm.x * width, y: norm.y * height });
  const forehead = px(face.forehead);
  const nose = px(face.noseTip);
  const eyesCenter = px(face.eyesCenter);
  const leftEye = px(face.leftEye);
  const rightEye = px(face.rightEye);
  const leftCheek = px(face.leftCheek);
  const rightCheek = px(face.rightCheek);
  const mouth = px(face.mouthCenter);

  const faceW = face.faceWidth * width;
  const eyeDist = Math.max(face.eyeDistance * width, 40);
  const rot = face.angle || 0;

  if (filterId === 'dog') {
    // Floppy ears
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(forehead.x + dir * faceW * 0.38, forehead.y - faceW * 0.16);
      ctx.rotate(rot + dir * 0.3);
      ctx.fillStyle = '#8d5b32';
      ctx.strokeStyle = '#5c3818';
      ctx.lineWidth = Math.max(2, faceW * 0.012);
      ctx.beginPath();
      ctx.ellipse(dir * faceW * 0.12, faceW * 0.25, faceW * 0.16, faceW * 0.34, dir * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e29578';
      ctx.beginPath();
      ctx.ellipse(dir * faceW * 0.12, faceW * 0.28, faceW * 0.08, faceW * 0.2, dir * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    // Nose & tongue
    ctx.save();
    ctx.translate(nose.x, nose.y);
    ctx.rotate(rot);
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(0, 0, faceW * 0.11, faceW * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.ellipse(-faceW * 0.03, -faceW * 0.025, faceW * 0.03, faceW * 0.015, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(mouth.x, mouth.y + faceW * 0.04);
    ctx.rotate(rot);
    ctx.fillStyle = '#fb7185';
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, faceW * 0.05, faceW * 0.08, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (filterId === 'cat') {
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(forehead.x + dir * faceW * 0.32, forehead.y - faceW * 0.18);
      ctx.rotate(rot + dir * 0.32);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dir * faceW * 0.24, -faceW * 0.38);
      ctx.lineTo(dir * faceW * 0.04, -faceW * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.moveTo(dir * faceW * 0.05, -faceW * 0.06);
      ctx.lineTo(dir * faceW * 0.2, -faceW * 0.32);
      ctx.lineTo(dir * faceW * 0.08, -faceW * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.save();
    ctx.translate(nose.x, nose.y);
    ctx.rotate(rot);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(0, 0, faceW * 0.045, faceW * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Whiskers
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    [-1, 1].forEach((dir) => {
      const chk = dir === -1 ? leftCheek : rightCheek;
      [-1, 0, 1].forEach((row) => {
        ctx.beginPath();
        ctx.moveTo(chk.x + dir * faceW * 0.05, chk.y + row * 10);
        ctx.lineTo(chk.x + dir * faceW * 0.34, chk.y + row * 22);
        ctx.stroke();
      });
    });
  } else if (filterId === 'bunny') {
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(forehead.x + dir * faceW * 0.22, forehead.y - faceW * 0.14);
      ctx.rotate(rot + dir * 0.14);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -faceW * 0.34, faceW * 0.11, faceW * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.ellipse(0, -faceW * 0.32, faceW * 0.055, faceW * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.save();
    ctx.translate(nose.x, nose.y);
    ctx.rotate(rot);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(0, 0, faceW * 0.055, faceW * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (filterId === 'bear') {
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(forehead.x + dir * faceW * 0.36, forehead.y - faceW * 0.22);
      ctx.rotate(rot);
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(0, 0, faceW * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(0, 0, faceW * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.save();
    ctx.translate(nose.x, nose.y + faceW * 0.04);
    ctx.rotate(rot);
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(0, 0, faceW * 0.16, faceW * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.ellipse(0, -faceW * 0.03, faceW * 0.06, faceW * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (filterId === 'fox') {
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(forehead.x + dir * faceW * 0.34, forehead.y - faceW * 0.18);
      ctx.rotate(rot + dir * 0.28);
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dir * faceW * 0.26, -faceW * 0.44);
      ctx.lineTo(-dir * faceW * 0.02, -faceW * 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath();
      ctx.moveTo(dir * faceW * 0.14, -faceW * 0.24);
      ctx.lineTo(dir * faceW * 0.26, -faceW * 0.44);
      ctx.lineTo(dir * faceW * 0.06, -faceW * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.save();
    ctx.translate(nose.x, nose.y);
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(0, 0, faceW * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (filterId === 'panda') {
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(forehead.x + dir * faceW * 0.36, forehead.y - faceW * 0.22);
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(0, 0, faceW * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    [leftEye, rightEye].forEach((eye, i) => {
      ctx.save();
      ctx.translate(eye.x, eye.y);
      ctx.rotate(rot + (i === 0 ? -0.2 : 0.2));
      ctx.fillStyle = 'rgba(9, 9, 11, 0.72)';
      ctx.beginPath();
      ctx.ellipse(0, 0, eyeDist * 0.3, eyeDist * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.save();
    ctx.translate(nose.x, nose.y);
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(0, 0, faceW * 0.07, faceW * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (filterId === 'blush' || filterId === 'hearts') {
    [leftCheek, rightCheek].forEach((chk) => {
      const g = ctx.createRadialGradient(chk.x, chk.y, 0, chk.x, chk.y, faceW * 0.16);
      g.addColorStop(0, 'rgba(244, 63, 94, 0.55)');
      g.addColorStop(1, 'rgba(251, 113, 133, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(chk.x, chk.y, faceW * 0.16, 0, Math.PI * 2);
      ctx.fill();
    });
    if (filterId === 'hearts') {
      [-0.28, 0, 0.28].forEach((off, i) => {
        drawHeart(ctx, forehead.x + faceW * off, forehead.y - faceW * (0.34 + (i % 2) * 0.12), faceW * 0.06, '#fb7185');
      });
    }
  } else if (filterId === 'flowercrown') {
    ctx.save();
    ctx.translate(forehead.x, forehead.y - faceW * 0.15);
    ctx.rotate(rot);
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-faceW * 0.5, 14);
    ctx.quadraticCurveTo(0, -26, faceW * 0.5, 14);
    ctx.stroke();
    [
      { x: 0, y: -18, r: 0.09, c: '#f43f5e' },
      { x: -0.22, y: -10, r: 0.075, c: '#fb923c' },
      { x: 0.22, y: -10, r: 0.075, c: '#fb923c' },
      { x: -0.4, y: 0, r: 0.065, c: '#ffffff' },
      { x: 0.4, y: 0, r: 0.065, c: '#ffffff' }
    ].forEach((fl) => {
      ctx.fillStyle = fl.c;
      ctx.beginPath();
      ctx.arc(faceW * fl.x, fl.y, faceW * fl.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  } else if (filterId === 'angelhalo') {
    ctx.save();
    ctx.translate(forehead.x, forehead.y - faceW * 0.42);
    ctx.rotate(rot);
    ctx.strokeStyle = '#fde047';
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 18;
    ctx.lineWidth = Math.max(5, faceW * 0.035);
    ctx.beginPath();
    ctx.ellipse(0, 0, faceW * 0.36, faceW * 0.1, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (filterId === 'crown' || filterId === 'princess') {
    ctx.save();
    ctx.translate(forehead.x, forehead.y - faceW * 0.24);
    ctx.rotate(rot);
    ctx.fillStyle = filterId === 'princess' ? '#e2e8f0' : '#eab308';
    ctx.strokeStyle = filterId === 'princess' ? '#94a3b8' : '#ca8a04';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-faceW * 0.42, 0);
    ctx.lineTo(-faceW * 0.48, -faceW * 0.32);
    ctx.lineTo(-faceW * 0.2, -faceW * 0.16);
    ctx.lineTo(0, -faceW * 0.45);
    ctx.lineTo(faceW * 0.2, -faceW * 0.16);
    ctx.lineTo(faceW * 0.48, -faceW * 0.32);
    ctx.lineTo(faceW * 0.42, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = filterId === 'princess' ? '#ec4899' : '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -faceW * 0.45, faceW * 0.035, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (filterId === 'devil') {
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(forehead.x + dir * faceW * 0.28, forehead.y - faceW * 0.18);
      ctx.rotate(rot + dir * 0.25);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-faceW * 0.07, 0);
      ctx.quadraticCurveTo(dir * faceW * 0.06, -faceW * 0.28, dir * faceW * 0.18, -faceW * 0.36);
      ctx.quadraticCurveTo(dir * faceW * 0.08, -faceW * 0.12, faceW * 0.07, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  } else if (filterId === 'sunglasses' || filterId === 'retroglasses') {
    ctx.save();
    ctx.translate(eyesCenter.x, eyesCenter.y);
    ctx.rotate(rot);
    ctx.strokeStyle = filterId === 'retroglasses' ? '#06b6d4' : '#18181b';
    ctx.lineWidth = eyeDist * 0.08;
    ctx.beginPath();
    ctx.moveTo(-eyeDist * 0.12, 0);
    ctx.lineTo(eyeDist * 0.12, 0);
    ctx.stroke();
    [-0.54, 0.54].forEach((side) => {
      ctx.fillStyle = filterId === 'retroglasses' ? 'rgba(15, 23, 42, 0.92)' : '#0f0f12';
      ctx.beginPath();
      ctx.roundRect(side * eyeDist - eyeDist * 0.42, -eyeDist * 0.28, eyeDist * 0.84, eyeDist * 0.56, eyeDist * 0.14);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  } else if (filterId === 'heartglasses') {
    [leftEye, rightEye].forEach((eye) => {
      drawHeart(ctx, eye.x, eye.y, eyeDist * 0.36, '#f43f5e');
    });
  } else if (filterId === 'roundglasses') {
    ctx.save();
    ctx.translate(eyesCenter.x, eyesCenter.y);
    ctx.rotate(rot);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = Math.max(3, eyeDist * 0.05);
    ctx.beginPath();
    ctx.arc(-eyeDist * 0.5, 0, eyeDist * 0.36, 0, Math.PI * 2);
    ctx.moveTo(-eyeDist * 0.14, 0);
    ctx.lineTo(eyeDist * 0.14, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeDist * 0.5, 0, eyeDist * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (filterId === 'beanie') {
    ctx.save();
    ctx.translate(forehead.x, forehead.y - faceW * 0.12);
    ctx.rotate(rot);
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.arc(0, 0, faceW * 0.52, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9f1239';
    ctx.beginPath();
    ctx.roundRect(-faceW * 0.54, -faceW * 0.08, faceW * 1.08, faceW * 0.18, faceW * 0.08);
    ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.arc(0, -faceW * 0.54, faceW * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (filterId === 'cap') {
    ctx.save();
    ctx.translate(forehead.x, forehead.y - faceW * 0.14);
    ctx.rotate(rot);
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(0, 0, faceW * 0.52, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.ellipse(0, 0, faceW * 0.58, faceW * 0.12, 0, 0, Math.PI);
    ctx.fill();
    ctx.restore();
  } else if (filterId === 'mustache') {
    ctx.save();
    ctx.translate(nose.x, nose.y + faceW * 0.12);
    ctx.rotate(rot);
    ctx.fillStyle = '#27272a';
    ctx.beginPath();
    ctx.ellipse(-faceW * 0.14, 0, faceW * 0.16, faceW * 0.06, -0.15, 0, Math.PI * 2);
    ctx.ellipse(faceW * 0.14, 0, faceW * 0.16, faceW * 0.06, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(rightEye.x, rightEye.y);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, eyeDist * 0.38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (filterId === 'butterflies') {
    [
      { x: forehead.x - faceW * 0.45, y: forehead.y - faceW * 0.18, c: '#38bdf8' },
      { x: forehead.x + faceW * 0.45, y: forehead.y - faceW * 0.25, c: '#f472b6' },
      { x: rightCheek.x + faceW * 0.22, y: rightCheek.y - faceW * 0.1, c: '#a78bfa' }
    ].forEach((b) => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.ellipse(-10, -4, 12, 8, -0.4, 0, Math.PI * 2);
      ctx.ellipse(10, -4, 12, 8, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (filterId === 'stars') {
    [
      { x: forehead.x - faceW * 0.3, y: forehead.y - faceW * 0.2 },
      { x: forehead.x + faceW * 0.3, y: forehead.y - faceW * 0.22 },
      { x: leftCheek.x - faceW * 0.14, y: leftCheek.y },
      { x: rightCheek.x + faceW * 0.14, y: rightCheek.y }
    ].forEach((st) => {
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(4, -4);
      ctx.lineTo(14, 0);
      ctx.lineTo(4, 4);
      ctx.lineTo(0, 14);
      ctx.lineTo(-4, 4);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-4, -4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  } else if (filterId === 'cybervisor') {
    ctx.save();
    ctx.translate(eyesCenter.x, eyesCenter.y);
    ctx.rotate(rot);
    ctx.fillStyle = 'rgba(6, 182, 212, 0.4)';
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 3;
    ctx.fillRect(-eyeDist * 1.15, -eyeDist * 0.32, eyeDist * 2.3, eyeDist * 0.64);
    ctx.strokeRect(-eyeDist * 1.15, -eyeDist * 0.32, eyeDist * 2.3, eyeDist * 0.64);
    ctx.restore();
  }

  ctx.restore();
}

function drawHeart(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size, -size * 0.3, -size * 0.5, -size, 0, -size * 0.4);
  ctx.bezierCurveTo(size * 0.5, -size, size, -size * 0.3, 0, size * 0.35);
  ctx.fill();
  ctx.restore();
}

function drawSnowOnCanvas(ctx, width, height) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 45; i++) {
    const x = ((i * 197) % 100) * (width / 100);
    const y = ((i * 313) % 100) * (height / 100);
    const r = (i % 4) + 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawConfettiOnCanvas(ctx, width, height) {
  const colors = ['#f59e0b', '#f43f5e', '#06b6d4', '#10b981', '#a855f7'];
  ctx.save();
  for (let i = 0; i < 50; i++) {
    ctx.fillStyle = colors[i % colors.length];
    const x = ((i * 173) % 100) * (width / 100);
    const y = ((i * 271) % 100) * (height / 100);
    ctx.fillRect(x, y, 10, 6);
  }
  ctx.restore();
}
