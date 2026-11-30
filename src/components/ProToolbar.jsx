import React from 'react';
import {
  Zap,
  ZapOff,
  Clock,
  Grid3X3,
  Ratio,
  Camera,
  Stamp,
  RotateCcw
} from 'lucide-react';

export default function ProToolbar({
  flashMode,
  setFlashMode,
  timerSeconds,
  setTimerSeconds,
  aspectRatio,
  setAspectRatio,
  showGrid,
  setShowGrid,
  addWatermark,
  setAddWatermark,
  onFlipCamera,
  isFacingUser
}) {
  // Cycle flash: off -> on -> auto -> off
  const toggleFlash = () => {
    if (flashMode === 'off') setFlashMode('on');
    else if (flashMode === 'on') setFlashMode('auto');
    else setFlashMode('off');
  };

  // Cycle timer: 0 -> 3 -> 5 -> 10 -> 0
  const toggleTimer = () => {
    if (timerSeconds === 0) setTimerSeconds(3);
    else if (timerSeconds === 3) setTimerSeconds(5);
    else if (timerSeconds === 5) setTimerSeconds(10);
    else setTimerSeconds(0);
  };

  // Cycle aspect ratio: 4-3 -> 1-1 -> 16-9 -> full -> 4-3
  const toggleAspect = () => {
    if (aspectRatio === '4-3') setAspectRatio('1-1');
    else if (aspectRatio === '1-1') setAspectRatio('16-9');
    else if (aspectRatio === '16-9') setAspectRatio('full');
    else setAspectRatio('4-3');
  };

  return (
    <header className="top-toolbar" role="region" aria-label="Camera Controls Toolbar">
      <div className="pro-brand">
        <span className="brand-dot" aria-hidden="true"></span>
        <span className="brand-title">LUMINA</span>
        <span className="brand-tag">PRO</span>
      </div>

      <div className="top-actions">
        {/* Flash Toggle */}
        <button
          type="button"
          className={`icon-btn ${flashMode !== 'off' ? 'active' : ''}`}
          onClick={toggleFlash}
          aria-label={`Flash mode: currently ${flashMode}`}
          title={`Flash: ${flashMode.toUpperCase()}`}
        >
          {flashMode === 'off' ? (
            <ZapOff size={18} aria-hidden="true" />
          ) : (
            <Zap size={18} aria-hidden="true" />
          )}
          {flashMode === 'auto' && <span className="badge-text">A</span>}
        </button>

        {/* Timer Toggle */}
        <button
          type="button"
          className={`icon-btn ${timerSeconds > 0 ? 'active' : ''}`}
          onClick={toggleTimer}
          aria-label={`Timer: ${timerSeconds === 0 ? 'Off' : `${timerSeconds} seconds`}`}
          title={`Timer: ${timerSeconds === 0 ? 'Off' : `${timerSeconds}s`}`}
        >
          <Clock size={18} aria-hidden="true" />
          {timerSeconds > 0 && <span className="badge-text">{timerSeconds}s</span>}
        </button>

        {/* Aspect Ratio Toggle */}
        <button
          type="button"
          className="icon-btn active"
          onClick={toggleAspect}
          aria-label={`Aspect ratio: ${aspectRatio}`}
          title={`Aspect Ratio: ${aspectRatio.toUpperCase()}`}
        >
          <Ratio size={18} aria-hidden="true" />
          <span className="badge-text">{aspectRatio.replace('-', ':')}</span>
        </button>

        {/* Grid Toggle */}
        <button
          type="button"
          className={`icon-btn ${showGrid ? 'active' : ''}`}
          onClick={() => setShowGrid(!showGrid)}
          aria-label={`Rule of thirds grid: ${showGrid ? 'On' : 'Off'}`}
          title={`Grid: ${showGrid ? 'ON' : 'OFF'}`}
        >
          <Grid3X3 size={18} aria-hidden="true" />
        </button>

        {/* Timestamp Stamp Watermark Toggle */}
        <button
          type="button"
          className={`icon-btn ${addWatermark ? 'active' : ''}`}
          onClick={() => setAddWatermark(!addWatermark)}
          aria-label={`Pro date watermark stamp: ${addWatermark ? 'Enabled' : 'Disabled'}`}
          title={`Pro Stamp: ${addWatermark ? 'ON' : 'OFF'}`}
        >
          <Stamp size={18} aria-hidden="true" />
        </button>

        {/* Flip Camera */}
        <button
          type="button"
          className="icon-btn"
          onClick={onFlipCamera}
          aria-label={`Switch camera, currently ${isFacingUser ? 'front selfie' : 'back camera'}`}
          title="Switch Camera"
        >
          <RotateCcw size={18} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
