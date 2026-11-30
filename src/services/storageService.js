import { openDB } from 'idb';

const DB_NAME = 'snapstudio_db';
const DB_VERSION = 1;

let dbPromise = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('photos')) {
          const photoStore = db.createObjectStore('photos', { keyPath: 'id' });
          photoStore.createIndex('createdAt', 'createdAt');
          photoStore.createIndex('albumId', 'albumId');
          photoStore.createIndex('isFavorite', 'isFavorite');
        }
        if (!db.objectStoreNames.contains('albums')) {
          db.createObjectStore('albums', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('presets')) {
          db.createObjectStore('presets', { keyPath: 'id' });
        }
      }
    });
  }
  return dbPromise;
}

export async function savePhoto(photo) {
  const db = await getDB();
  const record = {
    id: photo.id || `snap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: photo.name || `SnapStudio_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`,
    dataUrl: photo.dataUrl,
    thumbUrl: photo.thumbUrl || photo.dataUrl,
    width: photo.width || 1280,
    height: photo.height || 720,
    createdAt: photo.createdAt || new Date().toISOString(),
    isFavorite: Boolean(photo.isFavorite),
    isSelfie: Boolean(photo.isSelfie),
    isEdited: Boolean(photo.isEdited),
    hasAR: Boolean(photo.hasAR),
    filterName: photo.filterName || 'Original',
    arFilterName: photo.arFilterName || 'None',
    albumId: photo.albumId || null,
    metadata: photo.metadata || {}
  };
  await db.put('photos', record);
  return record;
}

export async function getAllPhotos() {
  const db = await getDB();
  const list = await db.getAll('photos');
  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function updatePhoto(id, patch) {
  const db = await getDB();
  const existing = await db.get('photos', id);
  if (!existing) return null;
  const updated = { ...existing, ...patch };
  await db.put('photos', updated);
  return updated;
}

export async function deletePhoto(id) {
  const db = await getDB();
  await db.delete('photos', id);
}

export async function bulkDeletePhotos(ids) {
  const db = await getDB();
  const tx = db.transaction('photos', 'readwrite');
  await Promise.all(ids.map((id) => tx.store.delete(id)));
  await tx.done;
}

export async function clearAllPhotos() {
  const db = await getDB();
  await db.clear('photos');
}

export async function getAlbums() {
  const db = await getDB();
  return db.getAll('albums');
}

export async function createAlbum(name) {
  const db = await getDB();
  const album = {
    id: `alb_${Date.now()}`,
    name: name.trim(),
    createdAt: new Date().toISOString()
  };
  await db.put('albums', album);
  return album;
}

export async function deleteAlbum(id) {
  const db = await getDB();
  await db.delete('albums', id);
}

export async function getPresets() {
  const db = await getDB();
  return db.getAll('presets');
}

export async function savePreset(preset) {
  const db = await getDB();
  const record = {
    id: preset.id || `preset_${Date.now()}`,
    name: preset.name,
    filterId: preset.filterId || 'original',
    adjustments: preset.adjustments,
    createdAt: new Date().toISOString()
  };
  await db.put('presets', record);
  return record;
}

export async function deletePreset(id) {
  const db = await getDB();
  await db.delete('presets', id);
}

export async function getStorageEstimate() {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      return {
        usageBytes: est.usage || 0,
        quotaBytes: est.quota || 0
      };
    }
  } catch {
    // fallback
  }
  return { usageBytes: 0, quotaBytes: 0 };
}
