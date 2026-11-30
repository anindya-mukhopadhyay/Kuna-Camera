import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Sparkles, Palette, Sliders, Images, HardDrive, ShieldCheck } from 'lucide-react';
import { useGalleryStore } from '../stores/galleryStore';
import { useCameraStore } from '../stores/cameraStore';
import { useEditorStore } from '../stores/editorStore';
import { CUTE_FILTERS } from '../constants/cuteFilters';
import { COLOR_FILTERS } from '../constants/filters';
import { enumerateCameras } from '../services/cameraService';

export default function HomePage() {
  const navigate = useNavigate();
  const { photos, storageInfo } = useGalleryStore();
  const { setActiveARFilterId, setActiveColorFilterId } = useCameraStore();
  const openInEditor = useEditorStore((s) => s.openPhoto);
  const [camCount, setCamCount] = useState(null);

  useEffect(() => {
    enumerateCameras().then((list) => setCamCount(list.length));
  }, []);

  const recentPhotos = photos.slice(0, 6);
  const favoritePhotos = photos.filter((p) => p.isFavorite).slice(0, 4);
  const usedMB = ((storageInfo.usageBytes || 0) / (1024 * 1024)).toFixed(1);

  return (
    <div className="page-scroll" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Hero Welcome Card */}
      <section
        className="card"
        style={{
          background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          padding: '1.5rem'
        }}
      >
        <div>
          <span className="badge-pill" style={{ marginBottom: '0.5rem', color: 'var(--accent-color)' }}>
            <ShieldCheck size={13} /> 100% Local & Private Processing
          </span>
          <h1 style={{ fontSize: '1.75rem' }}>Welcome to SnapStudio</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 520, marginTop: 4 }}>
            Your all-in-one browser photography studio. Capture pro shots, try 25+ tracked Snapchat-style AR lenses, grade with 32 film presets, and edit non-destructively.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" style={{ padding: '0.75rem 1.35rem' }} onClick={() => navigate('/camera')}>
            <Camera size={18} /> Open Camera
          </button>
          <button type="button" className="btn" onClick={() => navigate('/editor')}>
            <Sliders size={18} /> Open Editor
          </button>
        </div>
      </section>

      {/* Status & Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div className="btn-icon active"><Camera size={18} /></div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Camera Status</div>
            <strong style={{ fontSize: '0.95rem' }}>
              {camCount === null ? 'Checking...' : camCount > 0 ? `${camCount} Device(s) Ready` : 'Virtual Studio Ready'}
            </strong>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', cursor: 'pointer' }} onClick={() => navigate('/gallery')}>
          <div className="btn-icon active"><Images size={18} /></div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Local Gallery</div>
            <strong style={{ fontSize: '0.95rem' }}>{photos.length} Saved {photos.length === 1 ? 'Photo' : 'Photos'}</strong>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div className="btn-icon active"><HardDrive size={18} /></div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>IndexedDB Storage</div>
            <strong style={{ fontSize: '0.95rem' }}>{usedMB} MB Used</strong>
          </div>
        </div>
      </div>

      {/* Quick Cute AR Lenses */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
          <h2 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={18} color="var(--accent-color)" /> Quick AR Face Filters
          </h2>
          <button type="button" className="btn" style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem' }} onClick={() => navigate('/ar-studio')}>
            View All ({CUTE_FILTERS.length - 1})
          </button>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', overflowX: 'auto', paddingBottom: 4 }}>
          {CUTE_FILTERS.slice(1, 9).map((f) => (
            <button
              key={f.id}
              type="button"
              className="card"
              style={{ minWidth: 110, flexDirection: 'column', gap: 4, padding: '0.75rem', flexShrink: 0 }}
              onClick={() => {
                setActiveARFilterId(f.id);
                navigate('/camera');
              }}
            >
              <span style={{ fontSize: '1.6rem' }}>{f.emoji}</span>
              <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{f.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Color Filters */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
          <h2 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Palette size={18} color="var(--accent-color)" /> Pro Color Presets
          </h2>
          <button type="button" className="btn" style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem' }} onClick={() => navigate('/filters')}>
            Browse 32 Looks
          </button>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', overflowX: 'auto', paddingBottom: 4 }}>
          {COLOR_FILTERS.slice(1, 9).map((f) => (
            <button
              key={f.id}
              type="button"
              className="card"
              style={{
                minWidth: 120,
                flexDirection: 'column',
                gap: 4,
                padding: '0.75rem',
                flexShrink: 0,
                background: `linear-gradient(135deg, ${f.swatch[0]}33, ${f.swatch[1]}33)`
              }}
              onClick={() => {
                setActiveColorFilterId(f.id);
                navigate('/camera');
              }}
            >
              <span style={{ fontSize: '1.4rem' }}>{f.icon}</span>
              <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{f.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Captures */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
          <h2 style={{ fontSize: '1.1rem' }}>Recent Captures</h2>
          {photos.length > 0 && (
            <button type="button" className="btn" style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem' }} onClick={() => navigate('/gallery')}>
              Open Gallery
            </button>
          )}
        </div>
        {recentPhotos.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            No photos captured yet. Click <strong>Open Camera</strong> to snap your first shot!
          </div>
        ) : (
          <div className="grid-cards">
            {recentPhotos.map((p) => (
              <div
                key={p.id}
                className="card"
                style={{ padding: '0.45rem', cursor: 'pointer' }}
                onClick={() => {
                  openInEditor(p);
                  navigate('/editor');
                }}
              >
                <img src={p.thumbUrl || p.dataUrl} alt={p.name} style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 8 }} />
                <div style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.name}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Favorite Photos */}
      {favoritePhotos.length > 0 && (
        <section>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.65rem' }}>Favorites</h2>
          <div className="grid-cards">
            {favoritePhotos.map((p) => (
              <div
                key={p.id}
                className="card"
                style={{ padding: '0.45rem', cursor: 'pointer' }}
                onClick={() => navigate('/gallery')}
              >
                <img src={p.thumbUrl || p.dataUrl} alt={p.name} style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 8 }} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
