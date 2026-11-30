// Professional Color Filter Library (32 Filters across 5 Categories)

export const FILTER_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'natural', label: 'Natural' },
  { id: 'cinematic', label: 'Cinematic' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'aesthetic', label: 'Aesthetic' },
  { id: 'bw', label: 'B&W' }
];

export const COLOR_FILTERS = [
  // NATURAL
  { id: 'original', name: 'Original', category: 'natural', icon: '✨', swatch: ['#334155', '#64748b'], params: {}, overlay: null },
  { id: 'natural', name: 'Natural', category: 'natural', icon: '🌿', swatch: ['#10b981', '#059669'], params: { contrast: 105, saturate: 108, brightness: 102 }, overlay: null },
  { id: 'soft-natural', name: 'Soft Natural', category: 'natural', icon: '☁️', swatch: ['#94a3b8', '#cbd5e1'], params: { contrast: 95, brightness: 105, saturate: 96 }, overlay: null },
  { id: 'bright', name: 'Bright', category: 'natural', icon: '☀️', swatch: ['#fde047', '#facc15'], params: { brightness: 114, contrast: 104, saturate: 106 }, overlay: null },
  { id: 'clean', name: 'Clean', category: 'natural', icon: '💎', swatch: ['#38bdf8', '#e0f2fe'], params: { contrast: 108, brightness: 104, saturate: 104 }, overlay: null },
  { id: 'fresh', name: 'Fresh', category: 'natural', icon: '🍃', swatch: ['#34d399', '#a7f3d0'], params: { saturate: 116, brightness: 105, hueRotate: -6 }, overlay: null },

  // CINEMATIC
  { id: 'cinematic-warm', name: 'Cinematic Warm', category: 'cinematic', icon: '🎞️', swatch: ['#f59e0b', '#78350f'], params: { contrast: 118, saturate: 112, sepia: 18 }, overlay: 'vignette-warm' },
  { id: 'cinematic-cool', name: 'Cinematic Cool', category: 'cinematic', icon: '❄️', swatch: ['#0284c7', '#0f172a'], params: { contrast: 120, saturate: 92, hueRotate: 12 }, overlay: 'tint-cool' },
  { id: 'movie-look', name: 'Movie Look', category: 'cinematic', icon: '🎬', swatch: ['#0d9488', '#ea580c'], params: { contrast: 126, saturate: 115, brightness: 96 }, overlay: 'vignette-dark' },
  { id: 'film-grain', name: 'Film Grain', category: 'cinematic', icon: '📽️', swatch: ['#57534e', '#a8a29e'], params: { contrast: 114, saturate: 94, sepia: 10 }, overlay: 'grain' },
  { id: 'dramatic', name: 'Dramatic', category: 'cinematic', icon: '🎭', swatch: ['#1e293b', '#475569'], params: { contrast: 138, saturate: 85, brightness: 92 }, overlay: 'vignette-dark' },
  { id: 'moody', name: 'Moody', category: 'cinematic', icon: '🌧️', swatch: ['#334155', '#0f172a'], params: { contrast: 122, saturate: 78, brightness: 90 }, overlay: 'tint-cool' },
  { id: 'teal-orange', name: 'Teal & Orange', category: 'cinematic', icon: '🧡', swatch: ['#14b8a6', '#f97316'], params: { contrast: 124, saturate: 128, hueRotate: -14 }, overlay: 'teal-orange' },

  // VINTAGE
  { id: 'retro-90s', name: 'Retro 90s', category: 'vintage', icon: '📼', swatch: ['#eab308', '#ec4899'], params: { contrast: 112, saturate: 122, sepia: 22, brightness: 104 }, overlay: 'grain' },
  { id: 'vintage-film', name: 'Vintage Film', category: 'vintage', icon: '📷', swatch: ['#d97706', '#451a03'], params: { sepia: 32, contrast: 115, brightness: 103, saturate: 105 }, overlay: 'vignette-warm' },
  { id: 'polaroid', name: 'Polaroid', category: 'vintage', icon: '🖼️', swatch: ['#fef08a', '#cbd5e1'], params: { contrast: 96, brightness: 108, sepia: 20, saturate: 92 }, overlay: 'tint-warm' },
  { id: 'classic-film', name: 'Classic Film', category: 'vintage', icon: '🎞️', swatch: ['#b45309', '#78350f'], params: { contrast: 118, sepia: 24, saturate: 96 }, overlay: 'vignette-warm' },
  { id: 'old-camera', name: 'Old Camera', category: 'vintage', icon: '🕰️', swatch: ['#92400e', '#292524'], params: { sepia: 55, contrast: 125, brightness: 94 }, overlay: 'vignette-dark' },
  { id: 'sepia', name: 'Sepia', category: 'vintage', icon: '📜', swatch: ['#a16207', '#422006'], params: { sepia: 85, contrast: 110, brightness: 98 }, overlay: null },

  // AESTHETIC
  { id: 'dreamy', name: 'Dreamy', category: 'aesthetic', icon: '✨', swatch: ['#f472b6', '#c084fc'], params: { brightness: 110, contrast: 92, saturate: 115 }, overlay: 'glow-pink' },
  { id: 'soft-glow', name: 'Soft Glow', category: 'aesthetic', icon: '🌟', swatch: ['#fde68a', '#fda4af'], params: { brightness: 112, contrast: 94, saturate: 110 }, overlay: 'tint-warm' },
  { id: 'pastel', name: 'Pastel', category: 'aesthetic', icon: '🧁', swatch: ['#fbcfe8', '#a5f3fc'], params: { brightness: 110, contrast: 88, saturate: 105 }, overlay: 'glow-pink' },
  { id: 'pink-mood', name: 'Pink Mood', category: 'aesthetic', icon: '🌸', swatch: ['#f43f5e', '#fbcfe8'], params: { saturate: 122, brightness: 106, hueRotate: -12 }, overlay: 'glow-pink' },
  { id: 'golden-hour', name: 'Golden Hour', category: 'aesthetic', icon: '🌅', swatch: ['#f59e0b', '#fb7185'], params: { sepia: 28, saturate: 132, brightness: 106, contrast: 108 }, overlay: 'tint-warm' },
  { id: 'lavender', name: 'Lavender', category: 'aesthetic', icon: '💜', swatch: ['#a855f7', '#e9d5ff'], params: { saturate: 112, brightness: 105, hueRotate: 22 }, overlay: 'tint-lavender' },
  { id: 'peach', name: 'Peach', category: 'aesthetic', icon: '🍑', swatch: ['#fb923c', '#fed7aa'], params: { sepia: 18, saturate: 124, brightness: 107 }, overlay: 'tint-warm' },
  { id: 'cloudy', name: 'Cloudy', category: 'aesthetic', icon: '🌫️', swatch: ['#94a3b8', '#e2e8f0'], params: { contrast: 92, saturate: 82, brightness: 102 }, overlay: 'tint-cool' },
  { id: 'romantic', name: 'Romantic', category: 'aesthetic', icon: '🌹', swatch: ['#e11d48', '#fecdd3'], params: { brightness: 106, contrast: 98, saturate: 118, sepia: 12 }, overlay: 'glow-pink' },

  // BLACK & WHITE
  { id: 'classic-bw', name: 'Classic B&W', category: 'bw', icon: '🖤', swatch: ['#18181b', '#d4d4d8'], params: { grayscale: 100, contrast: 115 }, overlay: null },
  { id: 'high-contrast-bw', name: 'High Contrast', category: 'bw', icon: '⚫', swatch: ['#000000', '#ffffff'], params: { grayscale: 100, contrast: 150, brightness: 98 }, overlay: 'vignette-dark' },
  { id: 'soft-mono', name: 'Soft Monochrome', category: 'bw', icon: '🤍', swatch: ['#52525b', '#e4e4e7'], params: { grayscale: 100, contrast: 94, brightness: 106 }, overlay: null },
  { id: 'film-noir', name: 'Film Noir', category: 'bw', icon: '🕵️', swatch: ['#09090b', '#52525b'], params: { grayscale: 100, contrast: 142, brightness: 92 }, overlay: 'vignette-dark' }
];

export function getFilterById(id) {
  return COLOR_FILTERS.find((f) => f.id === id) || COLOR_FILTERS[0];
}

/**
 * Build CSS filter string scaled by intensity (0-100)
 */
export function buildCssFilter(filter, intensity = 100) {
  if (!filter || filter.id === 'original' || intensity <= 0) return 'none';
  const t = Math.max(0, Math.min(100, intensity)) / 100;
  const p = filter.params || {};

  const parts = [];
  if (p.brightness !== undefined) {
    parts.push(`brightness(${(100 + (p.brightness - 100) * t).toFixed(1)}%)`);
  }
  if (p.contrast !== undefined) {
    parts.push(`contrast(${(100 + (p.contrast - 100) * t).toFixed(1)}%)`);
  }
  if (p.saturate !== undefined) {
    parts.push(`saturate(${(100 + (p.saturate - 100) * t).toFixed(1)}%)`);
  }
  if (p.grayscale !== undefined) {
    parts.push(`grayscale(${(p.grayscale * t).toFixed(1)}%)`);
  }
  if (p.sepia !== undefined) {
    parts.push(`sepia(${(p.sepia * t).toFixed(1)}%)`);
  }
  if (p.hueRotate !== undefined) {
    parts.push(`hue-rotate(${(p.hueRotate * t).toFixed(1)}deg)`);
  }

  return parts.length > 0 ? parts.join(' ') : 'none';
}

/**
 * Apply subtle canvas color washes, vignettes, or grain overlays
 */
export function applyFilterOverlay(ctx, filter, width, height, intensity = 100) {
  if (!filter || !filter.overlay || intensity <= 0) return;
  const t = Math.max(0, Math.min(100, intensity)) / 100;
  ctx.save();

  if (filter.overlay === 'vignette-dark' || filter.overlay === 'vignette-warm') {
    const r = Math.min(width, height);
    const g = ctx.createRadialGradient(width / 2, height / 2, r * 0.38, width / 2, height / 2, r * 0.85);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, filter.overlay === 'vignette-warm'
      ? `rgba(45, 20, 5, ${(0.32 * t).toFixed(2)})`
      : `rgba(0, 0, 0, ${(0.38 * t).toFixed(2)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  } else if (filter.overlay === 'tint-warm') {
    ctx.fillStyle = `rgba(251, 146, 60, ${(0.14 * t).toFixed(2)})`;
    ctx.fillRect(0, 0, width, height);
  } else if (filter.overlay === 'tint-cool') {
    ctx.fillStyle = `rgba(14, 165, 233, ${(0.14 * t).toFixed(2)})`;
    ctx.fillRect(0, 0, width, height);
  } else if (filter.overlay === 'tint-lavender') {
    ctx.fillStyle = `rgba(168, 85, 247, ${(0.14 * t).toFixed(2)})`;
    ctx.fillRect(0, 0, width, height);
  } else if (filter.overlay === 'glow-pink') {
    ctx.fillStyle = `rgba(244, 63, 94, ${(0.1 * t).toFixed(2)})`;
    ctx.fillRect(0, 0, width, height);
  } else if (filter.overlay === 'teal-orange') {
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = `rgba(20, 184, 166, ${(0.22 * t).toFixed(2)})`;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}
