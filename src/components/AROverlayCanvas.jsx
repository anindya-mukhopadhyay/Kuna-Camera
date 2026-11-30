import React, { useEffect, useRef } from 'react';
import { renderARFiltersOnCanvas } from '../services/arRenderer';

export default function AROverlayCanvas({ filterId, faces, width, height }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !width || !height) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    if (!filterId || filterId === 'none' || !faces) return;
    renderARFiltersOnCanvas(ctx, filterId, faces, width, height);
  }, [filterId, faces, width, height]);

  if (!filterId || filterId === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="ar-overlay-canvas"
      aria-hidden="true"
    />
  );
}
