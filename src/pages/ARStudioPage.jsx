import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Camera, Check } from 'lucide-react';
import { AR_CATEGORIES, CUTE_FILTERS } from '../constants/cuteFilters';
import { useCameraStore } from '../stores/cameraStore';

export default function ARStudioPage() {
  const navigate = useNavigate();
  const { activeARFilterId, setActiveARFilterId } = useCameraStore();
  const [category, setCategory] = useState('all');

  const filtered = category === 'all'
    ? CUTE_FILTERS
    : CUTE_FILTERS.filter((f) => f.category === category);

  const handleTryFilter = (id) => {
    setActiveARFilterId(id);
    navigate('/camera');
  };

  return (
    <div className="page-scroll">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={24} color="var(--accent-color)" />
            AR Face Filter Studio
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 4 }}>
            Real-time multi-face landmark tracking powered by MediaPipe. Pick any AR lens to launch live in the camera.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/camera')}>
          <Camera size={17} /> Open Live AR Camera
        </button>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        {AR_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`btn ${category === cat.id ? 'btn-primary' : ''}`}
            style={{ borderRadius: 999, padding: '0.4rem 1rem', fontSize: '0.82rem' }}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* AR Filter Grid */}
      <div className="grid-cards">
        {filtered.map((item) => {
          const isActive = activeARFilterId === item.id;
          return (
            <div
              key={item.id}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
                borderColor: isActive ? 'var(--accent-color)' : undefined,
                boxShadow: isActive ? '0 0 0 1px var(--accent-color)' : undefined
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '2rem' }}>{item.emoji}</span>
                <span className="badge-pill" style={{ textTransform: 'capitalize' }}>{item.category}</span>
              </div>
              <div>
                <h3 style={{ fontSize: '0.95rem' }}>{item.name}</h3>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                  {item.description}
                </p>
              </div>
              <button
                type="button"
                className={`btn ${isActive ? 'btn-primary' : ''}`}
                style={{ marginTop: 'auto', width: '100%', fontSize: '0.8rem' }}
                onClick={() => handleTryFilter(item.id)}
              >
                {isActive ? <><Check size={15} /> Active — Open Cam</> : 'Try in Camera'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
