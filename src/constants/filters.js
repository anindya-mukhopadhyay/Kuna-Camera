// Professional Color Grade & Photographic Filter Presets

export const COLOR_FILTERS = [
  {
    id: 'none',
    name: 'Original',
    subtitle: 'Natural True Color',
    icon: '✨',
    cssFilter: 'none',
    applyCanvas: (ctx, width, height) => {
      // Clean, no alteration
    }
  },
  {
    id: 'vintage',
    name: 'Kodak Film',
    subtitle: 'Warm 35mm Analog',
    icon: '🎞️',
    cssFilter: 'sepia(0.25) contrast(1.15) brightness(1.04) saturate(1.1)',
    applyCanvas: (ctx, width, height) => {
      // Subtle warm vignette
      const gradient = ctx.createRadialGradient(
        width / 2, height / 2, Math.min(width, height) * 0.4,
        width / 2, height / 2, Math.min(width, height) * 0.8
      );
      gradient.addColorStop(0, 'rgba(255, 235, 205, 0)');
      gradient.addColorStop(1, 'rgba(40, 20, 10, 0.28)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  },
  {
    id: 'noir',
    name: 'Leica Noir',
    subtitle: 'Dramatic High-Contrast B&W',
    icon: '🖤',
    cssFilter: 'grayscale(1) contrast(1.38) brightness(0.96)',
    applyCanvas: (ctx, width, height) => {
      const gradient = ctx.createRadialGradient(
        width / 2, height / 2, Math.min(width, height) * 0.45,
        width / 2, height / 2, Math.min(width, height) * 0.85
      );
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    subtitle: 'Neon Cyan & Magenta',
    icon: '⚡',
    cssFilter: 'contrast(1.25) saturate(1.4) hue-rotate(185deg)',
    applyCanvas: (ctx, width, height) => {
      ctx.save();
      ctx.globalCompositeOperation = 'color-burn';
      ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  },
  {
    id: 'golden',
    name: 'Golden Hour',
    subtitle: 'Warm Sunset Glow',
    icon: '🌅',
    cssFilter: 'sepia(0.3) saturate(1.3) brightness(1.06) contrast(1.1)',
    applyCanvas: (ctx, width, height) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, 'rgba(251, 146, 60, 0.15)');
      gradient.addColorStop(1, 'rgba(217, 119, 6, 0.25)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  },
  {
    id: 'glam',
    name: 'Soft Glam',
    subtitle: 'Radiant Skin Glow',
    icon: '🌸',
    cssFilter: 'contrast(1.05) brightness(1.08) saturate(1.15)',
    applyCanvas: (ctx, width, height) => {
      const gradient = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, Math.min(width, height) * 0.7
      );
      gradient.addColorStop(0, 'rgba(255, 220, 230, 0.12)');
      gradient.addColorStop(1, 'rgba(244, 63, 94, 0.05)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  },
  {
    id: 'emerald',
    name: 'Teal & Orange',
    subtitle: 'Hollywood Cinematic',
    icon: '🎬',
    cssFilter: 'contrast(1.2) saturate(1.25) hue-rotate(-15deg)',
    applyCanvas: (ctx, width, height) => {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(20, 184, 166, 0.2)';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  },
  {
    id: 'vibrant',
    name: 'Vivid Pop',
    subtitle: 'Ultra Punchy Colors',
    icon: '🍭',
    cssFilter: 'contrast(1.22) saturate(1.55) brightness(1.02)',
    applyCanvas: () => {}
  }
];
