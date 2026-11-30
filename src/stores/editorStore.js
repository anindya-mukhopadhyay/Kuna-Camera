import { create } from 'zustand';

export const DEFAULT_EDIT_STATE = {
  rotate: 0, // 0, 90, 180, 270
  straighten: 0, // -45 to +45 deg
  flipH: false,
  flipV: false,
  cropRatio: 'original', // 'original' | '1:1' | '4:3' | '16:9' | '3:4'
  filterId: 'original',
  filterIntensity: 100,
  adjustments: {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    exposure: 0,
    highlights: 0,
    shadows: 0,
    temperature: 0,
    tint: 0,
    sharpness: 0,
    clarity: 0,
    vignette: 0,
    fade: 0,
    grain: 0,
    blur: 0,
    vibrance: 0
  },
  beauty: {
    skinSmooth: 0,
    faceBrighten: 0,
    softGlow: 0,
    blemishSoften: 0,
    teethWhiten: 0,
    eyeBrighten: 0
  },
  frame: 'none', // 'none' | 'polaroid' | 'minimal' | 'film' | 'neon'
  watermark: false,
  dateStamp: false,
  textLayers: [], // { id, text, x, y, fontSize, color, fontFamily, shadow, rotation }
  stickerLayers: [], // { id, emoji, x, y, size, rotation }
  drawPaths: [] // { id, color, width, points: [{x, y}] }
};

export const useEditorStore = create((set, get) => ({
  sourcePhoto: null,
  present: structuredClone(DEFAULT_EDIT_STATE),
  past: [],
  future: [],

  openPhoto: (photo) =>
    set({
      sourcePhoto: photo,
      present: structuredClone(DEFAULT_EDIT_STATE),
      past: [],
      future: []
    }),

  updatePresent: (updater, recordHistory = true) => {
    const { present, past } = get();
    const next = typeof updater === 'function' ? updater(present) : { ...present, ...updater };
    if (recordHistory) {
      set({
        past: [...past.slice(-24), structuredClone(present)],
        present: next,
        future: []
      });
    } else {
      set({ present: next });
    }
  },

  undo: () => {
    const { past, present, future } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      present: previous,
      future: [structuredClone(present), ...future]
    });
  },

  redo: () => {
    const { past, present, future } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({
      past: [...past, structuredClone(present)],
      present: next,
      future: future.slice(1)
    });
  },

  resetEdits: () => {
    const { present, past } = get();
    set({
      past: [...past.slice(-24), structuredClone(present)],
      present: structuredClone(DEFAULT_EDIT_STATE),
      future: []
    });
  }
}));
