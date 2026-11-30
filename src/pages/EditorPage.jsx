import React, { useState, useEffect, useRef } from 'react';
import {
  Upload, Undo2, Redo2, RotateCcw, RotateCw, FlipHorizontal, FlipVertical,
  Download, Save, Sparkles, Sliders, Crop, Palette, Smile, Type, Wand2
} from 'lucide-react';
import { useEditorStore } from '../stores/editorStore';
import { useGalleryStore } from '../stores/galleryStore';
import { COLOR_FILTERS } from '../constants/filters';
import {
  renderEditedPhoto,
  analyzeImageStats,
  applyAIBackgroundEffect
} from '../services/imageProcessingService';
import ExportModal from '../components/export/ExportModal';

const EDITOR_TABS = [
  { id: 'adjust', label: 'Adjust', icon: Sliders },
  { id: 'crop', label: 'Crop', icon: Crop },
  { id: 'filters', label: 'Filters', icon: Palette },
  { id: 'beauty', label: 'Beauty', icon: Smile },
  { id: 'creative', label: 'Creative', icon: Type },
  { id: 'ai', label: 'AI Tools', icon: Wand2 }
];

const ADJUSTMENT_CONTROLS = [
  { key: 'brightness', label: 'Brightness', min: 50, max: 160, def: 100 },
  { key: 'contrast', label: 'Contrast', min: 50, max: 160, def: 100 },
  { key: 'saturation', label: 'Saturation', min: 0, max: 200, def: 100 },
  { key: 'exposure', label: 'Exposure', min: -50, max: 50, def: 0 },
  { key: 'highlights', label: 'Highlights', min: -50, max: 50, def: 0 },
  { key: 'shadows', label: 'Shadows', min: -50, max: 50, def: 0 },
  { key: 'temperature', label: 'Temperature', min: -50, max: 50, def: 0 },
  { key: 'tint', label: 'Tint', min: -50, max: 50, def: 0 },
  { key: 'sharpness', label: 'Sharpness', min: 0, max: 100, def: 0 },
  { key: 'clarity', label: 'Clarity', min: -30, max: 60, def: 0 },
  { key: 'vibrance', label: 'Vibrance', min: -50, max: 60, def: 0 },
  { key: 'vignette', label: 'Vignette', min: 0, max: 100, def: 0 },
  { key: 'fade', label: 'Fade', min: 0, max: 80, def: 0 },
  { key: 'grain', label: 'Grain', min: 0, max: 80, def: 0 },
  { key: 'blur', label: 'Blur', min: 0, max: 50, def: 0 }
];

const STICKER_EMOJIS = ['💖', '✨', '🔥', '🌟', '🐶', '🕶️', '🌸', '👑', '🎉', '🦋', '😍', '📸'];

export default function EditorPage() {
  const { sourcePhoto, present, past, future, openPhoto, updatePresent, undo, redo, resetEdits } = useEditorStore();
  const { photos, addPhoto } = useGalleryStore();

  const [activeTab, setActiveTab] = useState('adjust');
  const [previewUrl, setPreviewUrl] = useState('');
  const [workingSource, setWorkingSource] = useState(null);
  const [showExport, setShowExport] = useState(false);
  const [aiStatus, setAiStatus] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [textInput, setTextInput] = useState('SnapStudio');
  const [textColor, setTextColor] = useState('#ffffff');
  const [textFont, setTextFont] = useState('"Plus Jakarta Sans", sans-serif');
  const [drawEnabled, setDrawEnabled] = useState(false);
  const [drawColor, setDrawColor] = useState('#f59e0b');
  const [isDrawing, setIsDrawing] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const previewImgRef = useRef(null);

  // Default to most recent gallery photo if none selected
  useEffect(() => {
    if (!sourcePhoto && photos.length > 0) {
      openPhoto(photos[0]);
    }
  }, [sourcePhoto, photos, openPhoto]);

  useEffect(() => {
    if (sourcePhoto?.dataUrl) {
      setWorkingSource(sourcePhoto.dataUrl);
    }
  }, [sourcePhoto]);

  // Debounced non-destructive preview render
  useEffect(() => {
    if (!workingSource) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await renderEditedPhoto(workingSource, present, { maxWidth: 1200, quality: 0.9 });
        if (!cancelled) setPreviewUrl(res.dataUrl);
      } catch (err) {
        console.error('Editor render error:', err);
      }
    }, 60);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [workingSource, present]);

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPEG, PNG, WebP).');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      alert('File size exceeds 25MB limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      openPhoto({
        id: `import_${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, ''),
        dataUrl: reader.result
      });
    };
    reader.readAsDataURL(file);
  };

  const setAdj = (key, val) => {
    updatePresent((p) => ({
      ...p,
      adjustments: { ...p.adjustments, [key]: val }
    }));
  };

  const setBeauty = (key, val) => {
    updatePresent((p) => ({
      ...p,
      beauty: { ...p.beauty, [key]: val }
    }));
  };

  const handleAddText = () => {
    if (!textInput.trim()) return;
    updatePresent((p) => ({
      ...p,
      textLayers: [
        ...p.textLayers,
        {
          id: `txt_${Date.now()}`,
          text: textInput.trim(),
          x: 0.5,
          y: 0.5,
          fontSize: 38,
          color: textColor,
          fontFamily: textFont,
          shadow: true,
          rotation: 0
        }
      ]
    }));
  };

  const handleAddSticker = (emoji) => {
    updatePresent((p) => ({
      ...p,
      stickerLayers: [
        ...p.stickerLayers,
        {
          id: `stk_${Date.now()}`,
          emoji,
          x: 0.3 + Math.random() * 0.4,
          y: 0.3 + Math.random() * 0.4,
          size: 56,
          rotation: 0
        }
      ]
    }));
  };

  // Freehand draw handlers on preview image
  const getNormalizedCoords = (e) => {
    const rect = previewImgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0.5, y: 0.5 };
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
    };
  };

  const handlePointerDown = (e) => {
    if (!drawEnabled) return;
    setIsDrawing(true);
    const pt = getNormalizedCoords(e);
    updatePresent((p) => ({
      ...p,
      drawPaths: [...p.drawPaths, { id: `draw_${Date.now()}`, color: drawColor, width: 5, points: [pt] }]
    }));
  };

  const handlePointerMove = (e) => {
    if (!drawEnabled || !isDrawing) return;
    const pt = getNormalizedCoords(e);
    updatePresent((p) => {
      const paths = [...p.drawPaths];
      const last = paths[paths.length - 1];
      if (!last) return p;
      paths[paths.length - 1] = { ...last, points: [...last.points, pt] };
      return { ...p, drawPaths: paths };
    }, false);
  };

  const handlePointerUp = () => setIsDrawing(false);

  const handleRunAIAnalyze = () => {
    if (!previewImgRef.current) return;
    const stats = analyzeImageStats(previewImgRef.current);
    setAiSuggestions(stats.suggestions);
    updatePresent((p) => ({
      ...p,
      adjustments: {
        ...p.adjustments,
        brightness: stats.recommendedBrightness,
        contrast: stats.recommendedContrast,
        saturation: stats.recommendedSaturation,
        temperature: stats.recommendedWarmth
      }
    }));
    setAiStatus('Smart histogram auto-enhancement applied!');
    setTimeout(() => setAiStatus(''), 3000);
  };

  const handleAIBackground = async (bgMode, bgColor = '#0f172a') => {
    if (!workingSource) return;
    setAiStatus('Running client-side AI segmentation model...');
    const res = await applyAIBackgroundEffect(workingSource, bgMode, bgColor);
    setWorkingSource(res.dataUrl);
    setAiStatus(
      res.usedModel
        ? 'MediaPipe AI segmentation applied!'
        : 'Applied radial portrait depth fallback (AI model offline).'
    );
    setTimeout(() => setAiStatus(''), 3500);
  };

  const handleSaveToGallery = async () => {
    if (!workingSource) return;
    const final = await renderEditedPhoto(workingSource, present, { format: 'image/jpeg', quality: 0.95 });
    await addPhoto({
      name: `${sourcePhoto?.name || 'SnapStudio'}_edited`,
      dataUrl: final.dataUrl,
      width: final.width,
      height: final.height,
      isEdited: true,
      filterName: COLOR_FILTERS.find((f) => f.id === present.filterId)?.name || 'Edited'
    });
    setSavedNotice('Saved edited photo to Gallery!');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div className="studio-split">
      {/* Main Canvas Stage */}
      <div className="studio-main-pane">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 1rem', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-secondary)', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <label className="btn" style={{ cursor: 'pointer', fontSize: '0.8rem' }}>
              <Upload size={15} /> Import
              <input type="file" accept="image/*" onChange={handleImportFile} hidden />
            </label>
            <button type="button" className="btn-icon" onClick={undo} disabled={past.length === 0} title="Undo" aria-label="Undo">
              <Undo2 size={16} />
            </button>
            <button type="button" className="btn-icon" onClick={redo} disabled={future.length === 0} title="Redo" aria-label="Redo">
              <Redo2 size={16} />
            </button>
            <button type="button" className="btn" onClick={resetEdits} style={{ fontSize: '0.8rem' }}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {savedNotice && <span style={{ fontSize: '0.78rem', color: 'var(--success)' }}>{savedNotice}</span>}
            <button type="button" className="btn" onClick={handleSaveToGallery} disabled={!workingSource}>
              <Save size={15} /> Save Copy
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setShowExport(true)} disabled={!workingSource}>
              <Download size={15} /> Export
            </button>
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', overflow: 'hidden' }}>
          {previewUrl ? (
            <img
              ref={previewImgRef}
              src={previewUrl}
              alt="Photo editor canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                borderRadius: 8,
                cursor: drawEnabled ? 'crosshair' : 'default',
                touchAction: drawEnabled ? 'none' : 'auto'
              }}
            />
          ) : (
            <div className="empty-gallery">
              <Sparkles size={40} color="var(--accent-color)" />
              <h3>No Photo Loaded</h3>
              <p style={{ fontSize: '0.85rem' }}>Import a photo or capture one in the Camera to start editing.</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Studio Tools Panel */}
      <aside className="studio-side-pane" aria-label="Editor Tools">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {EDITOR_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`btn ${activeTab === id ? 'btn-primary' : ''}`}
              style={{ padding: '0.45rem 0.3rem', fontSize: '0.75rem', flexDirection: 'column', gap: 2 }}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {activeTab === 'adjust' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {ADJUSTMENT_CONTROLS.map((c) => (
              <div key={c.key}>
                <div className="tweak-label">
                  <span>{c.label}</span>
                  <span>{present.adjustments[c.key]}</span>
                </div>
                <input
                  type="range"
                  min={c.min}
                  max={c.max}
                  value={present.adjustments[c.key]}
                  onChange={(e) => setAdj(c.key, Number(e.target.value))}
                  className="range-slider"
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'crop' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="btn" style={{ flex: 1 }} onClick={() => updatePresent((p) => ({ ...p, rotate: (p.rotate + 90) % 360 }))}>
                <RotateCw size={15} /> Rotate 90°
              </button>
              <button type="button" className="btn" onClick={() => updatePresent((p) => ({ ...p, flipH: !p.flipH }))} title="Flip Horizontal">
                <FlipHorizontal size={15} />
              </button>
              <button type="button" className="btn" onClick={() => updatePresent((p) => ({ ...p, flipV: !p.flipV }))} title="Flip Vertical">
                <FlipVertical size={15} />
              </button>
            </div>

            <div>
              <div className="tweak-label">
                <span>Straighten</span>
                <span>{present.straighten}°</span>
              </div>
              <input
                type="range"
                min="-45"
                max="45"
                value={present.straighten}
                onChange={(e) => updatePresent((p) => ({ ...p, straighten: Number(e.target.value) }))}
                className="range-slider"
              />
            </div>

            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 6 }}>Crop Aspect Ratio</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {['original', '1:1', '4:3', '3:4', '16:9'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`btn ${present.cropRatio === r ? 'btn-primary' : ''}`}
                    style={{ fontSize: '0.76rem', padding: '0.35rem 0.65rem', textTransform: 'capitalize' }}
                    onClick={() => updatePresent((p) => ({ ...p, cropRatio: r }))}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'filters' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <div className="tweak-label">
                <span>Filter Intensity</span>
                <span>{present.filterIntensity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={present.filterIntensity}
                onChange={(e) => updatePresent((p) => ({ ...p, filterIntensity: Number(e.target.value) }))}
                className="range-slider"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {COLOR_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`btn ${present.filterId === f.id ? 'btn-primary' : ''}`}
                  style={{ fontSize: '0.75rem', justifyContent: 'flex-start', padding: '0.45rem 0.6rem' }}
                  onClick={() => updatePresent((p) => ({ ...p, filterId: f.id }))}
                >
                  <span>{f.icon}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'beauty' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Natural portrait retouching controls calibrated to avoid artificial distortion.
            </p>
            {[
              { key: 'skinSmooth', label: 'Smooth Skin' },
              { key: 'faceBrighten', label: 'Face Brightness' },
              { key: 'softGlow', label: 'Soft Glow' },
              { key: 'blemishSoften', label: 'Blemish Soften' },
              { key: 'teethWhiten', label: 'Teeth Whitening' },
              { key: 'eyeBrighten', label: 'Eye Brightness' }
            ].map((b) => (
              <div key={b.key}>
                <div className="tweak-label">
                  <span>{b.label}</span>
                  <span>{present.beauty[b.key]}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={present.beauty[b.key]}
                  onChange={(e) => setBeauty(b.key, Number(e.target.value))}
                  className="range-slider"
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'creative' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 4 }}>Add Text Overlay</div>
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="input-field"
                style={{ marginBottom: 6 }}
              />
              <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} aria-label="Text color" />
                <select className="input-field" value={textFont} onChange={(e) => setTextFont(e.target.value)}>
                  <option value='"Plus Jakarta Sans", sans-serif'>Modern Sans</option>
                  <option value='"JetBrains Mono", monospace'>Mono Tech</option>
                  <option value='Georgia, serif'>Classic Serif</option>
                </select>
                <button type="button" className="btn btn-primary" onClick={handleAddText}>Add</button>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 4 }}>Stickers & Emojis</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {STICKER_EMOJIS.map((em) => (
                  <button key={em} type="button" className="btn" style={{ padding: '0.35rem 0.5rem', fontSize: '1.1rem' }} onClick={() => handleAddSticker(em)}>
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>Freehand Draw</span>
                <input type="color" value={drawColor} onChange={(e) => setDrawColor(e.target.value)} aria-label="Brush color" />
              </div>
              <button
                type="button"
                className={`btn ${drawEnabled ? 'btn-primary' : ''}`}
                style={{ width: '100%' }}
                onClick={() => setDrawEnabled(!drawEnabled)}
              >
                {drawEnabled ? 'Drawing Active (Drag on Photo)' : 'Enable Brush Tool'}
              </button>
            </div>

            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 4 }}>Frames & Stamps</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                {['none', 'polaroid', 'minimal', 'film', 'neon'].map((fr) => (
                  <button
                    key={fr}
                    type="button"
                    className={`btn ${present.frame === fr ? 'btn-primary' : ''}`}
                    style={{ fontSize: '0.74rem', padding: '0.3rem 0.6rem', textTransform: 'capitalize' }}
                    onClick={() => updatePresent((p) => ({ ...p, frame: fr }))}
                  >
                    {fr}
                  </button>
                ))}
              </div>
              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                <span>SnapStudio Watermark</span>
                <input type="checkbox" checked={present.watermark} onChange={(e) => updatePresent((p) => ({ ...p, watermark: e.target.checked }))} />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span>Date Stamp</span>
                <input type="checkbox" checked={present.dateStamp} onChange={(e) => updatePresent((p) => ({ ...p, dateStamp: e.target.checked }))} />
              </label>
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              All AI tools run locally in your browser. Photos are never uploaded to external servers.
            </p>
            <button type="button" className="btn btn-primary" onClick={handleRunAIAnalyze}>
              <Sparkles size={16} /> Smart Auto-Enhance & Analyze
            </button>
            <button type="button" className="btn" onClick={() => handleAIBackground('blur')}>
              Portrait Background Blur (MediaPipe AI)
            </button>
            <button type="button" className="btn" onClick={() => handleAIBackground('replace', '#1e1b4b')}>
              Studio Backdrop Replace
            </button>
            <button type="button" className="btn" onClick={() => handleAIBackground('transparent')}>
              Remove Background (Transparent PNG)
            </button>

            {aiStatus && (
              <div className="card" style={{ fontSize: '0.78rem', color: 'var(--accent-color)', padding: '0.6rem' }}>
                {aiStatus}
              </div>
            )}

            {aiSuggestions.length > 0 && (
              <div className="card" style={{ padding: '0.65rem' }}>
                <strong style={{ fontSize: '0.78rem' }}>Smart Suggestions</strong>
                <ul style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', paddingLeft: '1rem', marginTop: 4 }}>
                  {aiSuggestions.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </aside>

      <ExportModal
        isOpen={showExport}
        onClose={() => setShowExport(false)}
        photoDataUrl={workingSource}
        filename={sourcePhoto?.name || 'SnapStudio_Edited'}
        editState={present}
      />
    </div>
  );
}
