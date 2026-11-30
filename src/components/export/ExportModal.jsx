import React, { useState, useEffect } from 'react';
import { X, Download, Share2, Copy, Check, Sliders } from 'lucide-react';
import {
  EXPORT_FORMATS,
  RESOLUTION_PRESETS,
  downloadDataUrl,
  sharePhoto,
  copyImageToClipboard
} from '../../services/exportService';
import { renderEditedPhoto } from '../../services/imageProcessingService';
import { DEFAULT_EDIT_STATE } from '../../stores/editorStore';

export default function ExportModal({
  isOpen,
  onClose,
  photoDataUrl,
  filename = 'SnapStudio_Photo',
  editState = null,
  onOpenEditor = null
}) {
  const [format, setFormat] = useState('image/jpeg');
  const [resPreset, setResPreset] = useState('original');
  const [customWidth, setCustomWidth] = useState(1920);
  const [quality, setQuality] = useState(95);
  const [previewUrl, setPreviewUrl] = useState(photoDataUrl);
  const [dims, setDims] = useState({ width: 0, height: 0 });
  const [isRendering, setIsRendering] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareMsg, setShareMsg] = useState('');

  useEffect(() => {
    if (!isOpen || !photoDataUrl) return;
    let cancelled = false;

    async function prepareExport() {
      setIsRendering(true);
      try {
        const preset = RESOLUTION_PRESETS.find((r) => r.id === resPreset);
        const maxWidth = resPreset === 'custom' ? Number(customWidth) || 1280 : preset?.maxWidth || null;
        const result = await renderEditedPhoto(
          photoDataUrl,
          editState || DEFAULT_EDIT_STATE,
          { format, quality: quality / 100, maxWidth }
        );
        if (!cancelled) {
          setPreviewUrl(result.dataUrl);
          setDims({ width: result.width, height: result.height });
        }
      } catch (err) {
        console.error('Export render error:', err);
        if (!cancelled) setPreviewUrl(photoDataUrl);
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    }

    prepareExport();
    return () => { cancelled = true; };
  }, [isOpen, photoDataUrl, editState, format, resPreset, customWidth, quality]);

  if (!isOpen || !photoDataUrl) return null;

  const formatMeta = EXPORT_FORMATS.find((f) => f.id === format) || EXPORT_FORMATS[0];

  const handleDownload = () => {
    downloadDataUrl(previewUrl, `${filename}.${formatMeta.ext}`);
  };

  const handleCopy = async () => {
    try {
      await copyImageToClipboard(previewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setShareMsg(err.message);
      setTimeout(() => setShareMsg(''), 3000);
    }
  };

  const handleShare = async () => {
    try {
      const res = await sharePhoto(previewUrl, filename);
      if (!res.supported) {
        handleDownload();
        setShareMsg('Web Share unavailable — downloaded file instead.');
        setTimeout(() => setShareMsg(''), 2500);
      }
    } catch {
      // user cancelled share
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="exportTitle">
      <div className="modal-content" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <div>
            <h2 id="exportTitle" className="modal-title">Export & Download Center</h2>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {dims.width > 0 ? `${dims.width} × ${dims.height}px` : 'Preparing...'} • {formatMeta.label}
            </span>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close export modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ padding: '1rem', gap: '1rem' }}>
          <div className="photo-preview-wrap" style={{ maxHeight: '36vh' }}>
            <img src={previewUrl} alt="Export preview" className="photo-preview-img" style={{ maxHeight: '36vh', opacity: isRendering ? 0.6 : 1 }} />
          </div>

          <div className="tweak-controls" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                Format
              </label>
              <div style={{ display: 'flex', gap: 6 }}>
                {EXPORT_FORMATS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`btn ${format === f.id ? 'btn-primary' : ''}`}
                    style={{ flex: 1, padding: '0.4rem 0.5rem', fontSize: '0.78rem' }}
                    onClick={() => setFormat(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="exportResSelect" style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                Resolution
              </label>
              <select
                id="exportResSelect"
                className="input-field"
                value={resPreset}
                onChange={(e) => setResPreset(e.target.value)}
              >
                {RESOLUTION_PRESETS.map((r) => (
                  <option key={r.id} value={r.id}>{r.label}</option>
                ))}
                <option value="custom">Custom Width</option>
              </select>
            </div>

            {resPreset === 'custom' && (
              <div>
                <label htmlFor="customWidthInput" style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                  Width (px)
                </label>
                <input
                  id="customWidthInput"
                  type="number"
                  min="200"
                  max="4096"
                  value={customWidth}
                  onChange={(e) => setCustomWidth(e.target.value)}
                  className="input-field"
                />
              </div>
            )}

            {formatMeta.supportsQuality && (
              <div>
                <div className="tweak-label">
                  <span>Quality</span>
                  <span>{quality}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="range-slider"
                />
              </div>
            )}
          </div>

          {shareMsg && (
            <div style={{ fontSize: '0.8rem', color: 'var(--accent-color)' }}>{shareMsg}</div>
          )}
        </div>

        <div className="modal-footer" style={{ flexWrap: 'wrap' }}>
          {onOpenEditor && (
            <button type="button" className="btn" onClick={onOpenEditor}>
              <Sliders size={16} />
              Edit Photo
            </button>
          )}
          <button type="button" className="btn" onClick={handleCopy}>
            {copied ? <Check size={16} color="var(--success)" /> : <Copy size={16} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button type="button" className="btn" onClick={handleShare}>
            <Share2 size={16} />
            Share
          </button>
          <button type="button" className="btn btn-primary" onClick={handleDownload} style={{ flex: 1 }}>
            <Download size={17} />
            Download {formatMeta.label}
          </button>
        </div>
      </div>
    </div>
  );
}
