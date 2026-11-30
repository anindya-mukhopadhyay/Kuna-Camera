import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, AlertCircle, RefreshCw } from 'lucide-react';
import CuteFilterSVGs from './CuteFilterSVGs';
import { detectFaceInVideo, initFaceLandmarker, getDefaultFace } from '../services/faceDetection';
import { playFocusBeep } from '../services/soundEffects';

export default function CameraViewfinder({
  videoRef,
  isFacingUser,
  aspectRatio,
  showGrid,
  activeColorFilter,
  activeCuteFilter,
  countdown,
  isFlashing,
  onFaceUpdate,
  cameraError,
  onRetryCamera,
  onUseVirtualCamera
}) {
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 640, height: 480 });
  const [faceData, setFaceData] = useState(getDefaultFace());
  const [focusPoint, setFocusPoint] = useState(null);
  const [isFocusActive, setIsFocusActive] = useState(false);
  const [fps, setFps] = useState(60);
  const [tiltAngle, setTiltAngle] = useState(0);

  // Initialize MediaPipe FaceLandmarker in background
  useEffect(() => {
    initFaceLandmarker().catch((err) => {
      console.warn('MediaPipe pre-initialization note:', err);
    });
  }, []);

  // Update container dimensions on resize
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
  }, [aspectRatio]);

  // Handle device orientation for pro level horizon
  useEffect(() => {
    const handleOrientation = (e) => {
      if (e.gamma !== null) {
        setTiltAngle(Math.round(e.gamma));
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  // Real-time animation / face tracking loop
  useEffect(() => {
    let animId;
    let lastTime = performance.now();
    let frameCount = 0;

    const loop = () => {
      if (videoRef.current && videoRef.current.readyState >= 2) {
        const face = detectFaceInVideo(videoRef.current, isFacingUser);
        setFaceData(face);
        if (onFaceUpdate) {
          onFaceUpdate(face);
        }

        // FPS calculation
        frameCount++;
        const now = performance.now();
        if (now - lastTime >= 1000) {
          setFps(Math.round((frameCount * 1000) / (now - lastTime)));
          frameCount = 0;
          lastTime = now;
        }
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isFacingUser, onFaceUpdate, videoRef]);

  // Tap-to-focus handler
  const handleTapViewfinder = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setFocusPoint({ x, y });
    setIsFocusActive(true);
    playFocusBeep();

    setTimeout(() => {
      setIsFocusActive(false);
    }, 1200);
  };

  // Determine aspect ratio class
  const ratioClass = `ratio-${aspectRatio}`;
  const isLevel = Math.abs(tiltAngle) <= 1;

  return (
    <div className="viewfinder-container">
      {/* Screen flash strobe */}
      <div
        className={`camera-flash-overlay ${isFlashing ? 'flashing' : ''}`}
        aria-hidden="true"
      />

      {cameraError ? (
        <div className="empty-gallery">
          <AlertCircle size={48} color="#f43f5e" />
          <h3>Camera Access Required</h3>
          <p style={{ textAlign: 'center', maxWidth: 360, fontSize: '0.88rem' }}>
            {cameraError}
          </p>
          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="secondary-btn" onClick={onRetryCamera}>
              <RefreshCw size={18} />
              Try Real Camera
            </button>
            {onUseVirtualCamera && (
              <button type="button" className="primary-btn" onClick={onUseVirtualCamera}>
                <Camera size={18} />
                Try Virtual Studio Feed
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          ref={containerRef}
          className={`viewfinder-frame ${ratioClass}`}
          onClick={handleTapViewfinder}
          role="region"
          aria-label="Camera live viewfinder"
        >
          {/* Main Video Stream */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`camera-video ${isFacingUser ? 'mirrored' : ''}`}
            style={{
              filter: activeColorFilter ? activeColorFilter.cssFilter : 'none'
            }}
          />

          {/* Cute AR Filters SVG Layer */}
          {activeCuteFilter && activeCuteFilter.id !== 'none' && (
            <CuteFilterSVGs
              filterId={activeCuteFilter.id}
              face={faceData}
              width={dimensions.width}
              height={dimensions.height}
              isMirrored={isFacingUser}
            />
          )}

          {/* Rule of Thirds Grid Overlay */}
          {showGrid && (
            <div className="viewfinder-grid" aria-hidden="true">
              <div className="grid-line-h1" />
              <div className="grid-line-h2" />
              <div className="grid-line-v1" />
              <div className="grid-line-v2" />
            </div>
          )}

          {/* Pro Level Indicator */}
          <div className="level-indicator" aria-hidden="true">
            <div className={`level-bar ${isLevel ? 'levelled' : ''}`} />
            <div className={`level-center-dot ${isLevel ? 'levelled' : ''}`} />
            <div className={`level-bar ${isLevel ? 'levelled' : ''}`} />
          </div>

          {/* Tap-to-Focus Reticle */}
          {focusPoint && (
            <div
              className={`focus-reticle ${isFocusActive ? 'active' : ''}`}
              style={{
                left: `${focusPoint.x}px`,
                top: `${focusPoint.y}px`
              }}
              aria-hidden="true"
            />
          )}

          {/* AR Face Tracking Status Pill */}
          {activeCuteFilter && activeCuteFilter.id !== 'none' && (
            <div className={`ar-status-pill ${faceData.isAIActive && faceData.isDetected ? 'tracking' : ''}`}>
              <span className="ar-status-indicator" />
              <span>
                {faceData.isAIActive && faceData.isDetected
                  ? 'AI Face Track Active'
                  : 'Smart Center Anchor'}
              </span>
            </div>
          )}

          {/* Pro Telemetry Readout */}
          <div className="pro-telemetry" aria-hidden="true">
            <div className="telemetry-left">
              <div className="telemetry-item">
                <span>ISO</span>
                <span className="telemetry-val">100</span>
              </div>
              <div className="telemetry-item">
                <span>SHUTTER</span>
                <span className="telemetry-val">1/125</span>
              </div>
              <div className="telemetry-item">
                <span>EV</span>
                <span className="telemetry-val">+0.0</span>
              </div>
            </div>

            <div className="telemetry-right">
              <div className="telemetry-item">
                <span className="telemetry-val">{fps}</span>
                <span>FPS</span>
              </div>
              <div className="telemetry-item">
                <span className="telemetry-val">RAW</span>
              </div>
              <div className="telemetry-item">
                <span className="telemetry-val">4K</span>
              </div>
            </div>
          </div>

          {/* Big Countdown Timer Overlay */}
          {countdown !== null && (
            <div className="countdown-overlay">
              <div className="countdown-number">{countdown}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
