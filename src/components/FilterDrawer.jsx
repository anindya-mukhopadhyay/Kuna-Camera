import React, { useState } from 'react';
import { CUTE_FILTERS } from '../constants/cuteFilters';
import { COLOR_FILTERS } from '../constants/filters';
import { Sparkles, Palette } from 'lucide-react';

export default function FilterDrawer({
  activeCuteFilter,
  setActiveCuteFilter,
  activeColorFilter,
  setActiveColorFilter
}) {
  const [activeTab, setActiveTab] = useState('cute'); // 'cute' | 'color'

  return (
    <div className="filter-drawer-container">
      {/* Tab Switcher */}
      <div className="filter-tabs-row" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'cute'}
          className={`filter-tab-btn ${activeTab === 'cute' ? 'active' : ''}`}
          onClick={() => setActiveTab('cute')}
        >
          <Sparkles size={14} style={{ marginRight: 4 }} aria-hidden="true" />
          Cute AR Filters
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'color'}
          className={`filter-tab-btn ${activeTab === 'color' ? 'active' : ''}`}
          onClick={() => setActiveTab('color')}
        >
          <Palette size={14} style={{ marginRight: 4 }} aria-hidden="true" />
          Pro Looks
        </button>
      </div>

      {/* Carousel */}
      <div className="filter-carousel" role="region" aria-label="Filters carousel">
        {activeTab === 'cute' ? (
          CUTE_FILTERS.map((item) => {
            const isSelected = activeCuteFilter?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`filter-item-btn ${isSelected ? 'selected' : ''}`}
                onClick={() => setActiveCuteFilter(item)}
                aria-label={`Select cute filter ${item.name}`}
              >
                <div className="filter-item-preview">
                  <span aria-hidden="true">{item.emoji}</span>
                </div>
                <span className="filter-item-label">{item.name}</span>
              </button>
            );
          })
        ) : (
          COLOR_FILTERS.map((item) => {
            const isSelected = activeColorFilter?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`filter-item-btn ${isSelected ? 'selected' : ''}`}
                onClick={() => setActiveColorFilter(item)}
                aria-label={`Select color filter ${item.name}`}
              >
                <div
                  className="filter-item-preview"
                  style={{
                    background:
                      item.id === 'noir'
                        ? 'linear-gradient(135deg, #111 0%, #777 100%)'
                        : item.id === 'golden'
                        ? 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)'
                        : item.id === 'cyberpunk'
                        ? 'linear-gradient(135deg, #06b6d4 0%, #ec4899 100%)'
                        : item.id === 'vintage'
                        ? 'linear-gradient(135deg, #d97706 0%, #78350f 100%)'
                        : item.id === 'emerald'
                        ? 'linear-gradient(135deg, #0d9488 0%, #ea580c 100%)'
                        : item.id === 'glam'
                        ? 'linear-gradient(135deg, #fb7185 0%, #fda4af 100%)'
                        : 'rgba(255,255,255,0.1)'
                  }}
                >
                  <span aria-hidden="true">{item.icon}</span>
                </div>
                <span className="filter-item-label">{item.name}</span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
