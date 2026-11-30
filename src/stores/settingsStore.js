import { create } from 'zustand';

const SETTINGS_KEY = 'snapstudio_settings_v2';

const ACCENT_PALETTES = {
  gold: { main: '#f59e0b', hover: '#d97706', glow: 'rgba(245, 158, 11, 0.24)' },
  cyan: { main: '#06b6d4', hover: '#0891b2', glow: 'rgba(6, 182, 212, 0.24)' },
  rose: { main: '#f43f5e', hover: '#e11d48', glow: 'rgba(244, 63, 94, 0.24)' },
  emerald: { main: '#10b981', hover: '#059669', glow: 'rgba(16, 185, 129, 0.24)' },
  violet: { main: '#8b5cf6', hover: '#7c3aed', glow: 'rgba(139, 92, 246, 0.24)' }
};

const defaultSettings = {
  theme: 'dark', // 'dark' | 'light' | 'system'
  accentColor: 'gold',
  density: 'comfortable', // 'comfortable' | 'compact'
  highContrast: false,
  defaultAspectRatio: '4-3',
  defaultResolution: '1080p', // '720p' | '1080p' | '4k'
  mirrorSelfie: true,
  gridType: '3x3', // 'off' | '3x3' | 'golden'
  defaultTimer: 0,
  shutterSound: true,
  defaultExportFormat: 'image/jpeg',
  watermarkEnabled: true
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export function applyThemeToDOM(settings) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', settings.theme);
  root.setAttribute('data-density', settings.density);
  root.setAttribute('data-contrast', settings.highContrast ? 'high' : 'normal');

  const palette = ACCENT_PALETTES[settings.accentColor] || ACCENT_PALETTES.gold;
  root.style.setProperty('--accent-color', palette.main);
  root.style.setProperty('--accent-color-hover', palette.hover);
  root.style.setProperty('--accent-glow', palette.glow);
}

export const useSettingsStore = create((set, get) => {
  const initial = loadSettings();
  applyThemeToDOM(initial);

  return {
    ...initial,
    updateSetting: (key, value) => {
      const next = { ...get(), [key]: value };
      set({ [key]: value });
      try {
        const toPersist = {};
        for (const k of Object.keys(defaultSettings)) {
          toPersist[k] = next[k];
        }
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(toPersist));
      } catch {
        // ignore storage errors
      }
      applyThemeToDOM(next);
    },
    resetSettings: () => {
      set(defaultSettings);
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings));
      applyThemeToDOM(defaultSettings);
    }
  };
});
