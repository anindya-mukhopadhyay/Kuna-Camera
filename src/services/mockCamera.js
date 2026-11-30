// Virtual Studio Camera Feed Generator (for testing without a webcam)

let animationFrameId = null;

export function createMockCameraStream() {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  let tick = 0;

  const renderFrame = () => {
    tick += 0.03;
    const swayX = Math.sin(tick) * 25;
    const swayY = Math.cos(tick * 0.7) * 12;

    // Studio Background
    const bgGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGrad.addColorStop(0, '#1e293b');
    bgGrad.addColorStop(0.5, '#0f172a');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Warm studio softbox glow
    const glow = ctx.createRadialGradient(
      canvas.width * 0.5 + swayX, canvas.height * 0.4 + swayY, 50,
      canvas.width * 0.5, canvas.height * 0.5, 450
    );
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.12)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Shoulders
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(canvas.width * 0.5 + swayX, canvas.height * 0.85 + swayY, 260, 150, 0, 0, Math.PI * 2);
    ctx.fill();

    // Neck
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(canvas.width * 0.5 - 45 + swayX, canvas.height * 0.52 + swayY, 90, 110);

    // Head / Face
    ctx.fillStyle = '#ffedd5';
    ctx.beginPath();
    ctx.ellipse(canvas.width * 0.5 + swayX, canvas.height * 0.42 + swayY, 120, 150, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.ellipse(canvas.width * 0.5 + swayX, canvas.height * 0.32 + swayY, 130, 95, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(canvas.width * 0.5 - 45 + swayX, canvas.height * 0.40 + swayY, 12, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(canvas.width * 0.5 + 45 + swayX, canvas.height * 0.40 + swayY, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(canvas.width * 0.5 - 48 + swayX, canvas.height * 0.39 + swayY, 4, 0, Math.PI * 2);
    ctx.arc(canvas.width * 0.5 + 42 + swayX, canvas.height * 0.39 + swayY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.35)';
    ctx.beginPath();
    ctx.arc(canvas.width * 0.5 - 65 + swayX, canvas.height * 0.46 + swayY, 20, 0, Math.PI * 2);
    ctx.arc(canvas.width * 0.5 + 65 + swayX, canvas.height * 0.46 + swayY, 20, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(canvas.width * 0.5 + swayX, canvas.height * 0.47 + swayY, 32, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();

    // Studio watermark badge
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillText('STUDIO SIMULATOR FEED // 1080P', 40, canvas.height - 35);

    animationFrameId = requestAnimationFrame(renderFrame);
  };

  renderFrame();

  const stream = canvas.captureStream(30);

  // Monkey-patch stop to cancel animation frame
  const origGetTracks = stream.getTracks.bind(stream);
  stream.getTracks = () => {
    const tracks = origGetTracks();
    tracks.forEach((t) => {
      const origStop = t.stop.bind(t);
      t.stop = () => {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
        origStop();
      };
    });
    return tracks;
  };

  return stream;
}
