import { create } from 'zustand';
import {
  savePhoto,
  getAllPhotos,
  updatePhoto,
  deletePhoto,
  bulkDeletePhotos,
  clearAllPhotos,
  getAlbums,
  createAlbum,
  deleteAlbum,
  getPresets,
  savePreset,
  deletePreset,
  getStorageEstimate
} from '../services/storageService';

const FILTER_PREFS_KEY = 'snapstudio_filter_prefs_v2';

function loadFilterPrefs() {
  try {
    const raw = localStorage.getItem(FILTER_PREFS_KEY);
    return raw ? JSON.parse(raw) : { favorites: [], recent: [] };
  } catch {
    return { favorites: [], recent: [] };
  }
}

export const useGalleryStore = create((set, get) => {
  const prefs = loadFilterPrefs();

  return {
    photos: [],
    albums: [],
    presets: [],
    favoriteFilters: prefs.favorites,
    recentFilters: prefs.recent,
    storageInfo: { usageBytes: 0, quotaBytes: 0 },
    isLoaded: false,

    loadAll: async () => {
      try {
        const [photos, albums, presets, storageInfo] = await Promise.all([
          getAllPhotos(),
          getAlbums(),
          getPresets(),
          getStorageEstimate()
        ]);
        set({ photos, albums, presets, storageInfo, isLoaded: true });
      } catch (err) {
        console.error('Failed to load IndexedDB gallery:', err);
        set({ isLoaded: true });
      }
    },

    addPhoto: async (photoData) => {
      const saved = await savePhoto(photoData);
      const storageInfo = await getStorageEstimate();
      set((state) => ({
        photos: [saved, ...state.photos],
        storageInfo
      }));
      return saved;
    },

    patchPhoto: async (id, patch) => {
      const updated = await updatePhoto(id, patch);
      if (!updated) return null;
      set((state) => ({
        photos: state.photos.map((p) => (p.id === id ? updated : p))
      }));
      return updated;
    },

    removePhoto: async (id) => {
      await deletePhoto(id);
      const storageInfo = await getStorageEstimate();
      set((state) => ({
        photos: state.photos.filter((p) => p.id !== id),
        storageInfo
      }));
    },

    removeBulkPhotos: async (ids) => {
      await bulkDeletePhotos(ids);
      const storageInfo = await getStorageEstimate();
      const idSet = new Set(ids);
      set((state) => ({
        photos: state.photos.filter((p) => !idSet.has(p.id)),
        storageInfo
      }));
    },

    clearGallery: async () => {
      await clearAllPhotos();
      const storageInfo = await getStorageEstimate();
      set({ photos: [], storageInfo });
    },

    addAlbum: async (name) => {
      const album = await createAlbum(name);
      set((state) => ({ albums: [...state.albums, album] }));
      return album;
    },

    removeAlbum: async (id) => {
      await deleteAlbum(id);
      set((state) => ({ albums: state.albums.filter((a) => a.id !== id) }));
    },

    addPreset: async (preset) => {
      const saved = await savePreset(preset);
      set((state) => ({ presets: [...state.presets, saved] }));
      return saved;
    },

    removePreset: async (id) => {
      await deletePreset(id);
      set((state) => ({ presets: state.presets.filter((p) => p.id !== id) }));
    },

    toggleFavoriteFilter: (filterId) => {
      const current = get().favoriteFilters;
      const next = current.includes(filterId)
        ? current.filter((f) => f !== filterId)
        : [...current, filterId];
      set({ favoriteFilters: next });
      localStorage.setItem(
        FILTER_PREFS_KEY,
        JSON.stringify({ favorites: next, recent: get().recentFilters })
      );
    },

    recordRecentFilter: (filterId) => {
      if (!filterId || filterId === 'original') return;
      const current = get().recentFilters.filter((f) => f !== filterId);
      const next = [filterId, ...current].slice(0, 10);
      set({ recentFilters: next });
      localStorage.setItem(
        FILTER_PREFS_KEY,
        JSON.stringify({ favorites: get().favoriteFilters, recent: next })
      );
    }
  };
});
