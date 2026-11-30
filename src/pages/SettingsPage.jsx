import React from 'react';
import { Settings, Camera, Palette, Shield, Accessibility, Trash2, RotateCcw } from 'lucide-react';
import { useSettingsStore } from '../stores/settingsStore';
import { useGalleryStore } from '../stores/galleryStore';
import { useCameraStore } from '../stores/cameraStore';

export default function SettingsPage() {
  const settings = useSettingsStore();
  const { clearGallery, storageInfo, photos } = useGalleryStore();
  const cameraStore = useCameraStore();

  const applyAndPersistCameraDefault = (key, value) => {
    settings.updateSetting(key, value);
    if (key === 'defaultAspectRatio') cameraStore.setAspectRatio(value);
    if (key === 'defaultResolution') cameraStore.setResolution(value);
    if (key === 'mirrorSelfie') cameraStore.setMirrorSelfie(value);
    if (key === 'gridType') cameraStore.setGridType(value);
    if (key === 'defaultTimer') cameraStore.setTimerSeconds(value);
    if (key === 'shutterSound') cameraStore.setShutterSound(value);
  };

  const usedMB = ((storageInfo.usageBytes || 0) / (1024 * 1024)).toFixed(2);

  return (
    <div className="page-scroll" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 820 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Settings size={24} color="var(--accent-color)" /> Settings & Personalization
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
            Configure camera defaults, appearance theme, accessibility, and local privacy controls.
          </p>
        </div>
        <button type="button" className="btn" onClick={settings.resetSettings}>
          <RotateCcw size={15} /> Reset Defaults
        </button>
      </div>

      {/* Appearance Settings */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Palette size={18} color="var(--accent-color)" /> Appearance & Theme
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
          <div>
            <label htmlFor="themeSelect" style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Theme Mode</label>
            <select
              id="themeSelect"
              className="input-field"
              value={settings.theme}
              onChange={(e) => settings.updateSetting('theme', e.target.value)}
            >
              <option value="dark">Dark Studio</option>
              <option value="light">Light Clean</option>
              <option value="system">System Preference</option>
            </select>
          </div>

          <div>
            <label htmlFor="densitySelect" style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Interface Density</label>
            <select
              id="densitySelect"
              className="input-field"
              value={settings.density}
              onChange={(e) => settings.updateSetting('density', e.target.value)}
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 6 }}>Accent Color</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'gold', color: '#f59e0b', label: 'Amber Gold' },
              { id: 'cyan', color: '#06b6d4', label: 'Cyber Cyan' },
              { id: 'rose', color: '#f43f5e', label: 'Rose Pink' },
              { id: 'emerald', color: '#10b981', label: 'Emerald' },
              { id: 'violet', color: '#8b5cf6', label: 'Violet' }
            ].map((acc) => (
              <button
                key={acc.id}
                type="button"
                className={`btn ${settings.accentColor === acc.id ? 'btn-primary' : ''}`}
                style={{ fontSize: '0.78rem', padding: '0.38rem 0.75rem' }}
                onClick={() => settings.updateSetting('accentColor', acc.id)}
              >
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: acc.color, display: 'inline-block' }} />
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Camera Defaults */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Camera size={18} color="var(--accent-color)" /> Camera Defaults
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
          <div>
            <label htmlFor="defRes" style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Default Resolution</label>
            <select id="defRes" className="input-field" value={settings.defaultResolution} onChange={(e) => applyAndPersistCameraDefault('defaultResolution', e.target.value)}>
              <option value="720p">HD 720p</option>
              <option value="1080p">FHD 1080p</option>
              <option value="4k">UHD 4K</option>
            </select>
          </div>

          <div>
            <label htmlFor="defAspect" style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Default Aspect Ratio</label>
            <select id="defAspect" className="input-field" value={settings.defaultAspectRatio} onChange={(e) => applyAndPersistCameraDefault('defaultAspectRatio', e.target.value)}>
              <option value="4-3">4:3 Classic</option>
              <option value="3-4">3:4 Portrait</option>
              <option value="1-1">1:1 Square</option>
              <option value="16-9">16:9 Cinema</option>
              <option value="9-16">9:16 Vertical</option>
            </select>
          </div>

          <div>
            <label htmlFor="defGrid" style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Grid Overlay</label>
            <select id="defGrid" className="input-field" value={settings.gridType} onChange={(e) => applyAndPersistCameraDefault('gridType', e.target.value)}>
              <option value="off">Off</option>
              <option value="3x3">3×3 Rule of Thirds</option>
              <option value="golden">Golden Ratio (φ)</option>
            </select>
          </div>

          <div>
            <label htmlFor="defTimer" style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Default Timer</label>
            <select id="defTimer" className="input-field" value={settings.defaultTimer} onChange={(e) => applyAndPersistCameraDefault('defaultTimer', Number(e.target.value))}>
              <option value={0}>Off</option>
              <option value={3}>3 Seconds</option>
              <option value={5}>5 Seconds</option>
              <option value={10}>10 Seconds</option>
            </select>
          </div>
        </div>

        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
          <span>Mirror Selfie Preview & Capture</span>
          <input type="checkbox" checked={settings.mirrorSelfie} onChange={(e) => applyAndPersistCameraDefault('mirrorSelfie', e.target.checked)} />
        </label>
        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
          <span>Shutter & Timer Audio Effects</span>
          <input type="checkbox" checked={settings.shutterSound} onChange={(e) => applyAndPersistCameraDefault('shutterSound', e.target.checked)} />
        </label>
      </section>

      {/* Accessibility */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Accessibility size={18} color="var(--accent-color)" /> Accessibility
        </h2>
        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
          <span>High Contrast Borders & Controls</span>
          <input type="checkbox" checked={settings.highContrast} onChange={(e) => settings.updateSetting('highContrast', e.target.checked)} />
        </label>
      </section>

      {/* Privacy & Storage */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Shield size={18} color="var(--accent-color)" /> Privacy & Local Storage
        </h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          SnapStudio processes all camera streams, face tracking, and photo edits 100% locally on your device. No photos are uploaded to any server. Currently storing <strong>{photos.length} photos</strong> ({usedMB} MB) in IndexedDB.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              if (window.confirm('Delete all locally stored photos from IndexedDB?')) clearGallery();
            }}
          >
            <Trash2 size={15} /> Clear Local Gallery
          </button>
        </div>
      </section>
    </div>
  );
}
