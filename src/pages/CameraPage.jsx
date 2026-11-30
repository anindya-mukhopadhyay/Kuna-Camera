import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap, ZapOff, Clock, Grid3X3, Ratio, RotateCcw, Sliders,
  Volume2, VolumeX, Maximize2, Minimize2, Sparkles, Palette,
  Image as ImageIcon, Camera, AlertCircle, RefreshCw
} from 'lucide-react';
import { useCameraStore, CAMERA_MODES } from '../stores/cameraStore';
import { useGalleryStore } from '../stores/galleryStore';
import { useEditorStore } from '../stores/editorStore';
import {
  enumerateCameras,
  requestCameraStream,
  extractCapabilities,
  applyTrackConstraint,
  stopStream
} from '../services/cameraService';
import { initFaceLandmarker, detectFacesInVideo, getDefaultFace } from '../services/faceDetection';
import { createMockCameraStream } from '../services/mockCamera';
import { capturePhotoComposite } from '../services/photoProcessor';
import { playShutterSound, playTimerBeep, playFocusBeep } from '../services/soundEffects';
import { COLOR_FILTERS, getFilterById, buildCssFilter } from '../constants/filters';
import { CUTE_FILTERS } from '../constants/cuteFilters';
import AROverlayCanvas from '../components/AROverlayCanvas';
import ExportModal from '../components/export/ExportModal';
import '../styles/camera.css';

export default function CameraPage({ initialTab = 'ar' }) {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const containerRef = useRef(null);

  const {
    mode, setMode,
    devices, setDevices,
    selectedDeviceId, setSelectedDeviceId,
    facingMode, setFacingMode,
    resolution, setResolution,
    aspectRatio, setAspectRatio,
    gridType, setGridType,
    timerSeconds, setTimerSeconds,
    flashMode, setFlashMode,
    torchOn, setTorchOn,
    mirrorSelfie, setMirrorSelfie,
    shutterSound, setShutterSound,
    activeColorFilterId, setActiveColorFilterId,
    filterIntensity, setFilterIntensity,
    activeARFilterId, setActiveARFilterId,
    capabilities, setCapabilities,
    manualValues, setManualValue
  } = useCameraStore();

  const { photos, addPhoto, recordRecentFilter } = useGalleryStore();
  const openInEditor = useEditorStore((s) => s.openPhoto);

  const [dimensions, setDimensions] = useState({ width: 640, height: 480 });
  const [facesData, setFacesData] = useState([getDefaultFace()]);
  const [countdown, setCountdown] = useState(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [showManualPanel, setShowManualPanel] = useState(false);
  const [activeTab, setActiveTab] = useState(initialTab); // 'ar' | 'color'
  const [focusPoint, setFocusPoint] = useState(null);
  const [isFocusActive, setIsFocusActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lastCaptured, setLastCaptured] = useState(null);
  const [burstStatus, setBurstStatus] = useState('');

  const activeColorFilter = getFilterById(activeColorFilterId);
  const activeARFilter = CUTE_FILTERS.find((f) => f.id === activeARFilterId) || CUTE_FILTERS[0];
  const isMirrored = facingMode === 'user' && mirrorSelfie;

  const startCamera = useCallback(async () => {
    setCameraError(null);
    stopStream(streamRef.current);
    streamRef.current = null;

    try {
      const stream = await requestCameraStream({
        deviceId: selectedDeviceId,
        facingMode,
        resolution
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCapabilities(extractCapabilities(stream));
      const cams = await enumerateCameras();
      setDevices(cams);
    } catch (err) {
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Enable camera access in browser settings or use the Virtual Studio Feed.'
          : err.message || 'Unable to access camera device.'
      );
    }
  }, [selectedDeviceId, facingMode, resolution, setCapabilities, setDevices]);

  useEffect(() => {
    startCamera();
    initFaceLandmarker();
    return () => {
      stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, [startCamera]);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setDimensions({ width: Math.round(rect.width), height: Math.round(rect.height) });
        }
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [aspectRatio, showManualPanel]);

  useEffect(() => {
    let animId;
    const loop = () => {
      if (videoRef.current && videoRef.current.readyState >= 2 && activeARFilterId !== 'none') {
        const faces = detectFacesInVideo(videoRef.current, isMirrored);
        setFacesData(faces);
      }
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isMirrored, activeARFilterId]);

  const handleUseVirtualCamera = () => {
    setCameraError(null);
    stopStream(streamRef.current);
    const vStream = createMockCameraStream();
    streamRef.current = vStream;
    if (videoRef.current) {
      videoRef.current.srcObject = vStream;
    }
    setCapabilities({});
  };

  const handleManualChange = async (key, value) => {
    setManualValue(key, value);
    await applyTrackConstraint(streamRef.current, key, value);
  };

  const toggleTorch = async () => {
    const next = !torchOn;
    const ok = await applyTrackConstraint(streamRef.current, 'torch', next);
    if (ok) setTorchOn(next);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // fullscreen unsupported
    }
  };

  const snapSingle = useCallback(async (openPreview = true) => {
    if (!videoRef.current) return null;
    if (flashMode !== 'off') {
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 120);
    }
    if (shutterSound) playShutterSound();

    const photo = await capturePhotoComposite({
      videoElement: videoRef.current,
      isMirrored,
      activeColorFilter,
      filterIntensity,
      activeCuteFilter: activeARFilter,
      facesData,
      aspectRatio,
      addWatermark: false,
      mode
    });

    const saved = await addPhoto(photo);
    recordRecentFilter(activeColorFilterId);
    if (openPreview) setLastCaptured(saved);
    return saved;
  }, [
    flashMode, shutterSound, isMirrored, activeColorFilter, filterIntensity,
    activeARFilter, facesData, aspectRatio, mode, addPhoto, recordRecentFilter, activeColorFilterId
  ]);

  const performCapture = useCallback(async () => {
    if (isCapturing) return;
    setIsCapturing(true);
    try {
      if (mode === 'burst') {
        let last = null;
        for (let i = 1; i <= 5; i++) {
          setBurstStatus(`Burst ${i}/5`);
          last = await snapSingle(false);
          await new Promise((r) => setTimeout(r, 220));
        }
        setBurstStatus('');
        if (last) setLastCaptured(last);
      } else {
        await snapSingle(true);
      }
    } finally {
      setIsCapturing(false);
      setCountdown(null);
    }
  }, [isCapturing, mode, snapSingle]);

  const handleShutterClick = useCallback(() => {
    if (isCapturing || countdown !== null) return;
    if (timerSeconds === 0) {
      performCapture();
    } else {
      let c = timerSeconds;
      setCountdown(c);
      if (shutterSound) playTimerBeep(false);
      const id = setInterval(() => {
        c -= 1;
        if (c > 0) {
          setCountdown(c);
          if (shutterSound) playTimerBeep(false);
        } else {
          clearInterval(id);
          setCountdown(null);
          if (shutterSound) playTimerBeep(true);
          performCapture();
        }
      }, 1000);
    }
  }, [isCapturing, countdown, timerSeconds, shutterSound, performCapture]);

  const handleTapFocus = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setFocusPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setIsFocusActive(true);
    if (shutterSound) playFocusBeep();
    setTimeout(() => setIsFocusActive(false), 1100);
  };

  const cycleGrid = () => {
    if (gridType === 'off') setGridType('3x3');
    else if (gridType === '3x3') setGridType('golden');
    else setGridType('off');
  };

  const cycleTimer = () => {
    if (timerSeconds === 0) setTimerSeconds(3);
    else if (timerSeconds === 3) setTimerSeconds(5);
    else if (timerSeconds === 5) setTimerSeconds(10);
    else setTimerSeconds(0);
  };

  const cycleAspect = () => {
    const order = ['4-3', '3-4', '1-1', '9-16', '16-9', 'full'];
    const idx = order.indexOf(aspectRatio);
    setAspectRatio(order[(idx + 1) % order.length]);
  };

  const modeCss =
    mode === 'night'
      ? 'brightness(1.32) contrast(1.08) saturate(1.08)'
      : mode === 'macro'
      ? 'contrast(1.16) saturate(1.12)'
      : mode === 'beauty'
      ? 'brightness(1.08) contrast(0.96) saturate(1.08)'
      : '';

  const baseCssFilter = buildCssFilter(activeColorFilter, filterIntensity);
  const liveCssFilter = [baseCssFilter !== 'none' ? baseCssFilter : '', modeCss].filter(Boolean).join(' ') || 'none';
  const ratioClass = mode === 'panorama' ? 'ratio-16-9' : `ratio-${aspectRatio}`;

  const handleModeSelect = (mId) => {
    setMode(mId);
    if (mId === 'manual') {
      setShowManualPanel(true);
    } else if (showManualPanel && mode === 'manual') {
      setShowManualPanel(false);
    }
  };

  return (
    <div className="camera-app" style={{ width: '100%', height: '100%', maxWidth: '100%' }}>
      {/* Top Pro Toolbar */}
      <header className="top-toolbar" role="region" aria-label="Camera Quick Controls">
        <div className="pro-brand">
          <span className="brand-dot" aria-hidden="true" />
          <span className="brand-title">{mode.toUpperCase()}</span>
          <span className="brand-tag">{resolution.toUpperCase()}</span>
        </div>

        <div className="top-actions" style={{ flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`icon-btn ${flashMode !== 'off' || torchOn ? 'active' : ''}`}
            onClick={() => capabilities.torch ? toggleTorch() : setFlashMode(flashMode === 'off' ? 'on' : 'off')}
            aria-label="Toggle flash or torch"
            title={capabilities.torch ? 'Hardware Torch' : `Screen Flash: ${flashMode}`}
          >
            {flashMode === 'off' && !torchOn ? <ZapOff size={17} /> : <Zap size={17} />}
          </button>

          <button
            type="button"
            className={`icon-btn ${timerSeconds > 0 ? 'active' : ''}`}
            onClick={cycleTimer}
            aria-label={`Timer: ${timerSeconds}s`}
            title={`Timer: ${timerSeconds === 0 ? 'Off' : `${timerSeconds}s`}`}
          >
            <Clock size={17} />
            {timerSeconds > 0 && <span className="badge-text">{timerSeconds}s</span>}
          </button>

          <button
            type="button"
            className="icon-btn active"
            onClick={cycleAspect}
            aria-label={`Aspect ratio ${aspectRatio}`}
            title={`Aspect Ratio: ${aspectRatio.replace('-', ':')}`}
          >
            <Ratio size={17} />
            <span className="badge-text">{aspectRatio === 'full' ? 'FULL' : aspectRatio.replace('-', ':')}</span>
          </button>

          <button
            type="button"
            className={`icon-btn ${gridType !== 'off' ? 'active' : ''}`}
            onClick={cycleGrid}
            aria-label={`Grid: ${gridType}`}
            title={`Grid: ${gridType.toUpperCase()}`}
          >
            <Grid3X3 size={17} />
            {gridType !== 'off' && <span className="badge-text">{gridType === 'golden' ? 'φ' : '3×3'}</span>}
          </button>

          <button
            type="button"
            className={`icon-btn ${shutterSound ? 'active' : ''}`}
            onClick={() => setShutterSound(!shutterSound)}
            aria-label="Toggle shutter sound"
            title="Shutter Sound"
          >
            {shutterSound ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>

          <button
            type="button"
            className={`icon-btn ${showManualPanel || mode === 'manual' ? 'active' : ''}`}
            onClick={() => setShowManualPanel(!showManualPanel)}
            aria-label="Toggle manual pro camera settings"
            title="Pro Hardware Controls"
          >
            <Sliders size={17} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
        </div>
      </header>

      {/* Main Viewfinder */}
      <div className="viewfinder-container">
        <div className={`camera-flash-overlay ${isFlashing ? 'flashing' : ''}`} aria-hidden="true" />

        {cameraError ? (
          <div className="empty-gallery">
            <AlertCircle size={44} color="#f43f5e" />
            <h3>Camera Access Needed</h3>
            <p style={{ textAlign: 'center', maxWidth: 360, fontSize: '0.86rem' }}>{cameraError}</p>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button type="button" className="btn" onClick={startCamera}>
                <RefreshCw size={16} /> Retry Camera
              </button>
              <button type="button" className="btn btn-primary" onClick={handleUseVirtualCamera}>
                <Camera size={16} /> Use Virtual Studio Feed
              </button>
            </div>
          </div>
        ) : (
          <div
            ref={containerRef}
            className={`viewfinder-frame ${ratioClass}`}
            onClick={handleTapFocus}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`camera-video ${isMirrored ? 'mirrored' : ''}`}
              style={{
                filter: liveCssFilter,
                transform: `${isMirrored ? 'scaleX(-1) ' : ''}${mode === 'macro' ? 'scale(1.28)' : ''}`.trim() || undefined,
                transition: 'filter 0.2s ease, transform 0.25s ease'
              }}
            />

            {mode === 'portrait' && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  zIndex: 8,
                  background: 'radial-gradient(ellipse 52% 62% at 50% 45%, transparent 55%, rgba(8, 9, 13, 0.45) 100%)',
                  backdropFilter: 'blur(0px)'
                }}
              />
            )}

            {mode === 'panorama' && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '6%',
                  right: '6%',
                  top: '50%',
                  height: 2,
                  background: 'rgba(245, 158, 11, 0.75)',
                  boxShadow: '0 0 8px rgba(245, 158, 11, 0.6)',
                  pointerEvents: 'none',
                  zIndex: 16
                }}
              />
            )}

            <AROverlayCanvas
              filterId={activeARFilterId}
              faces={facesData}
              width={dimensions.width}
              height={dimensions.height}
            />

            {gridType === '3x3' && (
              <div className="viewfinder-grid" aria-hidden="true">
                <div className="grid-line-h1" />
                <div className="grid-line-h2" />
                <div className="grid-line-v1" />
                <div className="grid-line-v2" />
              </div>
            )}

            {gridType === 'golden' && (
              <div className="viewfinder-grid" aria-hidden="true">
                <div className="grid-line-h1" style={{ top: '38.2%' }} />
                <div className="grid-line-h2" style={{ top: '61.8%' }} />
                <div className="grid-line-v1" style={{ left: '38.2%' }} />
                <div className="grid-line-v2" style={{ left: '61.8%' }} />
              </div>
            )}

            {focusPoint && (
              <div
                className={`focus-reticle ${isFocusActive ? 'active' : ''}`}
                style={{ left: focusPoint.x, top: focusPoint.y }}
                aria-hidden="true"
              />
            )}

            {mode !== 'photo' && (
              <div className="ar-status-pill tracking" style={{ top: activeARFilterId !== 'none' ? 42 : 12 }}>
                <span>
                  {mode === 'portrait' && 'PORTRAIT • Bokeh Depth'}
                  {mode === 'night' && 'NIGHT • Low-Light Boost'}
                  {mode === 'macro' && 'MACRO • 1.28x Close-Up'}
                  {mode === 'panorama' && 'PANORAMA • 21:9 Wide Guide'}
                  {mode === 'burst' && 'BURST • 5-Shot Sequence'}
                  {mode === 'selfie' && 'SELFIE • Front Mirror'}
                  {mode === 'square' && 'SQUARE • 1:1 Frame'}
                  {mode === 'beauty' && 'BEAUTY • Soft Glow'}
                  {mode === 'manual' && 'MANUAL • Pro Controls'}
                </span>
              </div>
            )}

            {activeARFilterId !== 'none' && (
              <div className={`ar-status-pill ${facesData[0]?.isDetected ? 'tracking' : ''}`}>
                <span className="ar-status-indicator" />
                <span>
                  {facesData[0]?.isDetected
                    ? `AR Tracking (${facesData.length} face${facesData.length > 1 ? 's' : ''})`
                    : 'AR Center Anchor'}
                </span>
              </div>
            )}

            {burstStatus && (
              <div className="ar-status-pill tracking" style={{ top: 44 }}>
                {burstStatus}
              </div>
            )}

            {countdown !== null && (
              <div className="countdown-overlay">
                <div className="countdown-number">{countdown}</div>
              </div>
            )}
          </div>
        )}

        {/* Pro Hardware Manual Drawer */}
        {showManualPanel && (
          <div
            className="card"
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              width: 260,
              zIndex: 50,
              background: 'var(--bg-glass)',
              backdropFilter: 'blur(12px)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.82rem' }}>Hardware & Pro Controls</strong>
              <button type="button" className="btn-icon" style={{ width: 28, height: 28 }} onClick={() => setShowManualPanel(false)} aria-label="Close pro panel">
                ×
              </button>
            </div>

            {devices.length > 1 && (
              <div>
                <label style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Camera Device</label>
                <select
                  className="input-field"
                  value={selectedDeviceId || ''}
                  onChange={(e) => setSelectedDeviceId(e.target.value || null)}
                >
                  {devices.map((d, i) => (
                    <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${i + 1}`}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Resolution</label>
              <select
                className="input-field"
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
              >
                <option value="720p">HD 720p</option>
                <option value="1080p">FHD 1080p</option>
                <option value="4k">UHD 4K (if supported)</option>
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem' }}>
              <span>Mirror Selfie</span>
              <input
                type="checkbox"
                checked={mirrorSelfie}
                onChange={(e) => setMirrorSelfie(e.target.checked)}
              />
            </label>

            {capabilities.zoom && (
              <div>
                <div className="tweak-label">
                  <span>Zoom</span>
                  <span>{manualValues.zoom}x</span>
                </div>
                <input
                  type="range"
                  min={capabilities.zoom.min}
                  max={capabilities.zoom.max}
                  step={capabilities.zoom.step || 0.1}
                  value={manualValues.zoom}
                  onChange={(e) => handleManualChange('zoom', Number(e.target.value))}
                  className="range-slider"
                />
              </div>
            )}

            {capabilities.exposureCompensation && (
              <div>
                <div className="tweak-label">
                  <span>Exposure (EV)</span>
                  <span>{manualValues.exposureCompensation}</span>
                </div>
                <input
                  type="range"
                  min={capabilities.exposureCompensation.min}
                  max={capabilities.exposureCompensation.max}
                  step={capabilities.exposureCompensation.step || 0.1}
                  value={manualValues.exposureCompensation}
                  onChange={(e) => handleManualChange('exposureCompensation', Number(e.target.value))}
                  className="range-slider"
                />
              </div>
            )}

            {capabilities.iso && (
              <div>
                <div className="tweak-label">
                  <span>ISO</span>
                  <span>{manualValues.iso}</span>
                </div>
                <input
                  type="range"
                  min={capabilities.iso.min}
                  max={capabilities.iso.max}
                  step={capabilities.iso.step || 50}
                  value={manualValues.iso}
                  onChange={(e) => handleManualChange('iso', Number(e.target.value))}
                  className="range-slider"
                />
              </div>
            )}

            {!capabilities.zoom && !capabilities.exposureCompensation && !capabilities.iso && (
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Advanced optical sliders (Zoom, EV, ISO) appear automatically when exposed by your camera hardware.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Controls Deck */}
      <footer className="bottom-deck">
        {/* Camera Mode Strip */}
        <div className="filter-carousel" style={{ marginBottom: '0.35rem', padding: '0.15rem 0.25rem' }}>
          {CAMERA_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`filter-tab-btn ${mode === m.id ? 'active' : ''}`}
              onClick={() => handleModeSelect(m.id)}
              title={m.description}
              style={{ flexShrink: 0 }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Filter Category Tabs + Intensity */}
        <div className="filter-tabs-row" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`filter-tab-btn ${activeTab === 'ar' ? 'active' : ''}`}
              onClick={() => setActiveTab('ar')}
            >
              <Sparkles size={13} style={{ marginRight: 4 }} /> Cute AR ({CUTE_FILTERS.length - 1})
            </button>
            <button
              type="button"
              className={`filter-tab-btn ${activeTab === 'color' ? 'active' : ''}`}
              onClick={() => setActiveTab('color')}
            >
              <Palette size={13} style={{ marginRight: 4 }} /> Color Looks ({COLOR_FILTERS.length})
            </button>
          </div>

          {activeTab === 'color' && activeColorFilterId !== 'original' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, width: 130 }}>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{filterIntensity}%</span>
              <input
                type="range"
                min="0"
                max="100"
                value={filterIntensity}
                onChange={(e) => setFilterIntensity(Number(e.target.value))}
                className="range-slider"
                aria-label="Filter intensity"
              />
            </div>
          )}
        </div>

        {/* Filter Carousel */}
        <div className="filter-carousel">
          {activeTab === 'ar'
            ? CUTE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-item-btn ${activeARFilterId === f.id ? 'selected' : ''}`}
                  onClick={() => setActiveARFilterId(f.id)}
                >
                  <div className="filter-item-preview">{f.emoji}</div>
                  <span className="filter-item-label">{f.name}</span>
                </button>
              ))
            : COLOR_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-item-btn ${activeColorFilterId === f.id ? 'selected' : ''}`}
                  onClick={() => setActiveColorFilterId(f.id)}
                >
                  <div
                    className="filter-item-preview"
                    style={{
                      background: `linear-gradient(135deg, ${f.swatch[0]}, ${f.swatch[1]})`
                    }}
                  >
                    {f.icon}
                  </div>
                  <span className="filter-item-label">{f.name}</span>
                </button>
              ))}
        </div>

        {/* Shutter Row */}
        <div className="shutter-row">
          <button
            type="button"
            className="gallery-btn"
            onClick={() => navigate('/gallery')}
            aria-label={`Open Gallery (${photos.length} photos)`}
          >
            {photos[0] ? (
              <img src={photos[0].thumbUrl || photos[0].dataUrl} alt="Latest snap" className="gallery-thumb" />
            ) : (
              <ImageIcon size={20} color="#94a3b8" />
            )}
            {photos.length > 0 && <span className="gallery-badge">{photos.length}</span>}
          </button>

          <button
            type="button"
            className="shutter-button"
            onClick={handleShutterClick}
            disabled={isCapturing}
            aria-label="Capture photo"
          >
            <div className="shutter-core" />
          </button>

          <button
            type="button"
            className="switch-cam-btn"
            onClick={() => setFacingMode(facingMode === 'user' ? 'environment' : 'user')}
            aria-label="Flip camera"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </footer>

      {/* Export & Review Modal */}
      <ExportModal
        isOpen={Boolean(lastCaptured)}
        onClose={() => setLastCaptured(null)}
        photoDataUrl={lastCaptured?.dataUrl}
        filename={lastCaptured?.name || 'SnapStudio_Photo'}
        onOpenEditor={() => {
          openInEditor(lastCaptured);
          setLastCaptured(null);
          navigate('/editor');
        }}
      />
    </div>
  );
}
