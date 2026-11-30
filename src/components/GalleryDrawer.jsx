import React from 'react';
import { X, Download, Trash2, Camera, ExternalLink } from 'lucide-react';

export default function GalleryDrawer({
  isOpen,
  onClose,
  photos,
  onSelectPhoto,
  onDeletePhoto,
  onClearGallery
}) {
  if (!isOpen) return null;

  const handleDownloadSingle = (e, photo) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.download = `LuminaCam_${photo.id}.jpg`;
    link.href = photo.dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteSingle = (e, photoId) => {
    e.stopPropagation();
    onDeletePhoto(photoId);
  };

  return (
    <div
      className="gallery-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Photos Gallery"
    >
      {/* Header */}
      <div className="modal-header" style={{ borderRadius: 12, marginBottom: '0.75rem' }}>
        <div>
          <h2 className="modal-title">Photo Gallery</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {photos.length} {photos.length === 1 ? 'photo' : 'photos'} saved in this session
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {photos.length > 0 && (
            <button
              type="button"
              className="danger-btn"
              style={{ padding: '4px 10px', fontSize: '0.75rem' }}
              onClick={onClearGallery}
              title="Delete all photos"
            >
              <Trash2 size={14} />
              Clear All
            </button>
          )}

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close gallery"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Grid */}
      {photos.length === 0 ? (
        <div className="empty-gallery">
          <Camera size={44} color="#64748b" />
          <h3>No Snaps Yet</h3>
          <p style={{ fontSize: '0.84rem' }}>
            Choose a cute filter and tap the shutter button to click your first photo!
          </p>
          <button
            type="button"
            className="primary-btn"
            onClick={onClose}
            style={{ marginTop: '0.5rem', flex: 'none' }}
          >
            Back to Camera
          </button>
        </div>
      ) : (
        <div className="gallery-grid">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="gallery-card"
              onClick={() => onSelectPhoto(photo)}
              role="button"
              tabIndex={0}
              aria-label={`View photo taken with ${photo.cuteFilterName || photo.filterName}`}
            >
              <img
                src={photo.thumbUrl || photo.dataUrl}
                alt="Snapped photo"
                className="gallery-card-img"
                loading="lazy"
              />

              <div className="gallery-card-actions">
                <button
                  type="button"
                  className="gallery-action-btn"
                  onClick={(e) => handleDownloadSingle(e, photo)}
                  aria-label="Download photo"
                  title="Download"
                >
                  <Download size={14} />
                </button>
                <button
                  type="button"
                  className="gallery-action-btn"
                  onClick={(e) => handleDeleteSingle(e, photo.id)}
                  aria-label="Delete photo"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
