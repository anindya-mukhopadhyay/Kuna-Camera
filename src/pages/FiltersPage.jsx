import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Palette, Search, Heart, Camera, Sliders, Plus } from 'lucide-react';
import { COLOR_FILTERS, FILTER_CATEGORIES, buildCssFilter } from '../constants/filters';
import { useCameraStore } from '../stores/cameraStore';
import { useGalleryStore } from '../stores/galleryStore';

export default function FiltersPage() {
  const navigate = useNavigate();
  const { activeColorFilterId, setActiveColorFilterId, filterIntensity, setFilterIntensity } = useCameraStore();
  const { favoriteFilters, recentFilters, presets, toggleFavoriteFilter, addPreset, removePreset } = useGalleryStore();

  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [compareSplit, setCompareSplit] = useState(50);
  const [presetName, setPresetName] = useState('');

  const selectedFilter = COLOR_FILTERS.find((f) => f.id === activeColorFilterId) || COLOR_FILTERS[0];

  const filtered = COLOR_FILTERS.filter((f) => {
    const matchCat = category === 'all' || (category === 'favorites' ? favoriteFilters.includes(f.id) : f.category === category);
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleSavePreset = async (e) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    await addPreset({
      name: presetName.trim(),
      filterId: activeColorFilterId,
      adjustments: { intensity: filterIntensity }
    });
    setPresetName('');
  };

  return (
    <div className="page-scroll">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Palette size={24} color="var(--accent-color)" />
            Pro Color Filter Library
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 4 }}>
            32 handcrafted photography presets with live intensity & before/after comparison.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/camera')}>
          <Camera size={17} /> Apply in Camera
        </button>
      </div>

      {/* Live Before / After Comparison Preview */}
      <div className="card" style={{ marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', height: 210, borderRadius: 12, overflow: 'hidden', background: '#0f172a' }}>
          {/* Before (Original) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 35%, #3b82f6 70%, #10b981 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 800,
              fontSize: '1.25rem'
            }}
          >
            <div style={{ textAlign: 'center', textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
              <div>SAMPLE SCENE</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 500 }}>Original vs {selectedFilter.name}</div>
            </div>
          </div>

          {/* After (Filtered) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              clipPath: `inset(0 0 0 ${compareSplit}%)`,
              filter: buildCssFilter(selectedFilter, filterIntensity),
              background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 35%, #3b82f6 70%, #10b981 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 800,
              fontSize: '1.25rem'
            }}
          >
            <div style={{ textAlign: 'center', textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
              <div>SAMPLE SCENE</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 500 }}>{selectedFilter.name} ({filterIntensity}%)</div>
            </div>
          </div>

          {/* Split divider line */}
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${compareSplit}%`, width: 2, background: '#fff', pointerEvents: 'none' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div>
            <div className="tweak-label">
              <span>Before / After Split</span>
              <span>{compareSplit}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={compareSplit}
              onChange={(e) => setCompareSplit(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          <div>
            <div className="tweak-label">
              <span>Filter Intensity ({selectedFilter.name})</span>
              <span>{filterIntensity}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={filterIntensity}
              onChange={(e) => setFilterIntensity(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          <form onSubmit={handleSavePreset} style={{ display: 'flex', gap: 6 }}>
            <input
              type="text"
              placeholder="Save custom preset name..."
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              className="input-field"
            />
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Save
            </button>
          </form>
        </div>
      </div>

      {/* Saved Custom Presets & Recently Used */}
      {(presets.length > 0 || recentFilters.length > 0) && (
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              className="badge-pill"
              onClick={() => {
                setActiveColorFilterId(p.filterId);
                setFilterIntensity(p.adjustments?.intensity ?? 100);
              }}
            >
              <Sliders size={12} /> {p.name}
              <span
                onClick={(e) => { e.stopPropagation(); removePreset(p.id); }}
                style={{ marginLeft: 4, cursor: 'pointer', color: 'var(--danger)' }}
                title="Delete preset"
              >
                ×
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Search & Category Bar */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
          <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="search"
            placeholder="Search filters..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
            style={{ paddingLeft: 32 }}
          />
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {FILTER_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`btn ${category === cat.id ? 'btn-primary' : ''}`}
              style={{ padding: '0.38rem 0.85rem', borderRadius: 999, fontSize: '0.8rem' }}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
          <button
            type="button"
            className={`btn ${category === 'favorites' ? 'btn-primary' : ''}`}
            style={{ padding: '0.38rem 0.85rem', borderRadius: 999, fontSize: '0.8rem' }}
            onClick={() => setCategory('favorites')}
          >
            <Heart size={13} /> Favorites ({favoriteFilters.length})
          </button>
        </div>
      </div>

      {/* Filter Grid */}
      <div className="grid-cards">
        {filtered.map((item) => {
          const isSelected = activeColorFilterId === item.id;
          const isFav = favoriteFilters.includes(item.id);
          return (
            <div
              key={item.id}
              className="card"
              style={{
                borderColor: isSelected ? 'var(--accent-color)' : undefined,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem'
              }}
            >
              <div
                style={{
                  height: 76,
                  borderRadius: 10,
                  background: `linear-gradient(135deg, ${item.swatch[0]}, ${item.swatch[1]})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.8rem',
                  position: 'relative'
                }}
              >
                {item.icon}
                <button
                  type="button"
                  className="btn-icon"
                  style={{ position: 'absolute', top: 6, right: 6, width: 28, height: 28, minBlockSize: 28, minInlineSize: 28 }}
                  onClick={() => toggleFavoriteFilter(item.id)}
                  aria-label={`Favorite ${item.name}`}
                >
                  <Heart size={14} fill={isFav ? '#f43f5e' : 'none'} color={isFav ? '#f43f5e' : '#fff'} />
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.9rem' }}>{item.name}</strong>
                <span className="badge-pill" style={{ textTransform: 'capitalize' }}>{item.category}</span>
              </div>

              <button
                type="button"
                className={`btn ${isSelected ? 'btn-primary' : ''}`}
                style={{ width: '100%', fontSize: '0.8rem' }}
                onClick={() => setActiveColorFilterId(item.id)}
              >
                {isSelected ? 'Selected' : 'Select Filter'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
