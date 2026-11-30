import React, { useState, useEffect } from 'react';
import {
  Download,
  Share2,
  Trash2,
  X,
  Sliders,
  Check,
  Sparkles,
  Camera
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { applyPhotoAdjustments } from '../services/photoProcessor';

export default function PhotoModal({
  photo,
  onClose,
  onDelete,
  onSaveModified
}) {
  const [adjustedUrl, setAdjustedUrl] = useState(photo?.dataUrl || '');
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [showSliders, setShowSliders] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  const [adjustments, setAdjustments] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    warmth: 0,
    vignette: 0
  });

  // Confetti on open
  useEffect(() => {
    try {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.75 },
        colors: ['#f59e0b', '#fb7185', '#06b6d4', '#ffffff']
      });
    } catch {
      // Ignored
    }
  }, []);

  // Update photo when photo prop changes
  useEffect(() => {
    if (photo) {
      setAdjustedUrl(photo.dataUrl);
      setAdjustments({
        brightness: 100,
        contrast: 100,
        saturation: 100,
        warmth: 0,
        vignette: 0
      });
    }
  }, [photo]);

  // Apply slider adjustments
  const handleSliderChange = async (key, val) => {
    const updated = { ...adjustments, [key]: Number(val) };
    setAdjustments(updated);

    if (photo?.dataUrl) {
      setIsAdjusting(true);
      const res = await applyPhotoAdjustments(photo.dataUrl, updated);
      setAdjustedUrl(res);
      setIsAdjusting(false);
    }
  };

  // Download photo directly
  const handleDownload = () => {
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.download = `LuminaCam_${timestamp}.jpg`;
    link.href = adjustedUrl || photo.dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Share photo
  const handleShare = async () => {
    try {
      if (navigator.share) {
        // Convert dataUrl to blob
        const res = await fetch(adjustedUrl || photo.dataUrl);
        const blob = await res.blob();
        const file = new File([blob], 'LuminaCam_photo.jpg', { type: 'image/jpeg' });
        await navigator.share({
          title: 'Photo from LuminaCam Pro',
          text: 'Captured with LuminaCam Pro Camera App',
          files: [file]
        });
      } else {
        // Fallback: copy link or trigger download
        handleDownload();
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 2000);
      }
    } catch (err) {
      console.warn('Share not completed:', err);
    }
  };

  if (!photo) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="photoModalTitle"
    >
      <div className="modal-content">
        {/* Header */}
        <div className="modal-header">
          <div>
            <h2 id="photoModalTitle" className="modal-title">
              Photo Preview
            </h2>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {photo.width} × {photo.height} • {photo.cuteFilterName !== 'None' ? photo.cuteFilterName : photo.filterName}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              type="button"
              className={`icon-btn ${showSliders ? 'active' : ''}`}
              onClick={() => setShowSliders(!showSliders)}
              aria-label="Toggle image adjustment sliders"
              title="Adjust Brightness, Contrast & Warmth"
            >
              <Sliders size={18} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close preview and return to camera"
              title="Close (ESC)"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal-body">
          <div className="photo-preview-wrap">
            <img
              src={adjustedUrl}
              alt="Captured camera snap"
              className="photo-preview-img"
            />
          </div>

          {/* Post-Capture Tweak Sliders */}
          {showSliders && (
            <div className="tweak-controls">
              <div className="tweak-item">
                <div className="tweak-label">
                  <span>Brightness</span>
                  <span>{adjustments.brightness}%</span>
                </div>
                <input
                  type="range"
                  min="70"
                  max="140"
                  value={adjustments.brightness}
                  onChange={(e) => handleSliderChange('brightness', e.target.value)}
                  className="tweak-slider"
                />
              </div>

              <div className="tweak-item">
                <div className="tweak-label">
                  <span>Contrast</span>
                  <span>{adjustments.contrast}%</span>
                </div>
                <input
                  type="range"
                  min="70"
                  max="140"
                  value={adjustments.contrast}
                  onChange={(e) => handleSliderChange('contrast', e.target.value)}
                  className="tweak-slider"
                />
              </div>

              <div className="tweak-item">
                <div className="tweak-label">
                  <span>Saturation</span>
                  <span>{adjustments.saturation}%</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="160"
                  value={adjustments.saturation}
                  onChange={(e) => handleSliderChange('saturation', e.target.value)}
                  className="tweak-slider"
                />
              </div>

              <div className="tweak-item">
                <div className="tweak-label">
                  <span>Warmth</span>
                  <span>{adjustments.warmth > 0 ? `+${adjustments.warmth}` : adjustments.warmth}</span>
                </div>
                <input
                  type="range"
                  min="-40"
                  max="40"
                  value={adjustments.warmth}
                  onChange={(e) => handleSliderChange('warmth', e.target.value)}
                  className="tweak-slider"
                />
              </div>

              <div className="tweak-item">
                <div className="tweak-label">
                  <span>Vignette</span>
                  <span>{adjustments.vignette}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={adjustments.vignette}
                  onChange={(e) => handleSliderChange('vignette', e.target.value)}
                  className="tweak-slider"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="modal-footer">
          <button
            type="button"
            className="secondary-btn"
            onClick={onClose}
            title="Retake photo"
          >
            <Camera size={16} />
            Retake
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={handleShare}
            title="Share photo"
          >
            {shareSuccess ? <Check size={16} color="#34d399" /> : <Share2 size={16} />}
            {shareSuccess ? 'Downloaded!' : 'Share'}
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={handleDownload}
            title="Download HD photo to device"
          >
            <Download size={18} />
            Save & Download
          </button>

          {onDelete && (
            <button
              type="button"
              className="danger-btn"
              onClick={() => {
                onDelete(photo.id);
                onClose();
              }}
              title="Delete photo"
              aria-label="Delete photo"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
