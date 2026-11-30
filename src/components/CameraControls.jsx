import React from 'react';
import { RotateCcw, Image as ImageIcon } from 'lucide-react';
import FilterDrawer from './FilterDrawer';

export default function CameraControls({
  onShutterClick,
  isCapturing,
  lastPhoto,
  photoCount,
  onOpenGallery,
  onFlipCamera,
  isFacingUser,
  activeCuteFilter,
  setActiveCuteFilter,
  activeColorFilter,
  setActiveColorFilter
}) {
  return (
    <footer className="bottom-deck" role="region" aria-label="Camera Controls Deck">
      {/* Filters Horizontal Selector */}
      <FilterDrawer
        activeCuteFilter={activeCuteFilter}
        setActiveCuteFilter={setActiveCuteFilter}
        activeColorFilter={activeColorFilter}
        setActiveColorFilter={setActiveColorFilter}
      />

      {/* Main Shutter & Lens Deck */}
      <div className="shutter-row">
        {/* Gallery Preview Thumbnail */}
        <button
          type="button"
          className="gallery-btn"
          onClick={onOpenGallery}
          aria-label={`Open photo gallery, ${photoCount} photos saved`}
          title="Open Gallery"
        >
          {lastPhoto ? (
            <img
              src={lastPhoto.thumbUrl || lastPhoto.dataUrl}
              alt="Last captured snap"
              className="gallery-thumb"
            />
          ) : (
            <ImageIcon size={22} color="#94a3b8" />
          )}
          {photoCount > 0 && <span className="gallery-badge">{photoCount}</span>}
        </button>

        {/* Big Tactile Shutter Button */}
        <button
          type="button"
          className="shutter-button"
          onClick={onShutterClick}
          disabled={isCapturing}
          aria-label="Capture photo"
          title="Take Photo (Spacebar)"
        >
          <div className="shutter-core" />
        </button>

        {/* Switch Front/Back Lens */}
        <button
          type="button"
          className="switch-cam-btn"
          onClick={onFlipCamera}
          aria-label={`Flip camera, currently ${isFacingUser ? 'front' : 'rear'}`}
          title="Flip Camera"
        >
          <RotateCcw size={22} />
        </button>
      </div>
    </footer>
  );
}
