import React, { useState, useRef, useEffect, useCallback } from 'react';
import ProToolbar from './components/ProToolbar';
import CameraViewfinder from './components/CameraViewfinder';
import CameraControls from './components/CameraControls';
import PhotoModal from './components/PhotoModal';
import GalleryDrawer from './components/GalleryDrawer';
import { CUTE_FILTERS } from './constants/cuteFilters';
import { COLOR_FILTERS } from './constants/filters';
import { capturePhotoComposite } from './services/photoProcessor';
import { playShutterSound, playTimerBeep } from './services/soundEffects';
import { getDefaultFace } from './services/faceDetection';
import { createMockCameraStream } from './services/mockCamera';
import './styles/camera.css';

export default function App() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Camera Settings
  const [isFacingUser, setIsFacingUser] = useState(true);
  const [flashMode, setFlashMode] = useState('off'); // 'off' | 'on' | 'auto'
  const [timerSeconds, setTimerSeconds] = useState(0); // 0 | 3 | 5 | 10
  const [aspectRatio, setAspectRatio] = useState('4-3'); // '4-3' | '1-1' | '16-9' | 'full'
  const [showGrid, setShowGrid] = useState(true);
  const [addWatermark, setAddWatermark] = useState(true);

  // Active Filters
  const [activeCuteFilter, setActiveCuteFilter] = useState(CUTE_FILTERS[1]); // Default to 'Puppy Dog' filter
  const [activeColorFilter, setActiveColorFilter] = useState(COLOR_FILTERS[0]); // Default to 'Original'

  // Transient State
  const [countdown, setCountdown] = useState(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [faceData, setFaceData] = useState(getDefaultFace());

  // Gallery & Review Modal State
  const [capturedPhotos, setCapturedPhotos] = useState(() => {
    try {
      const saved = localStorage.getItem('luminacam_photos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [currentModalPhoto, setCurrentModalPhoto] = useState(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  // Persist gallery photos to localStorage
  useEffect(() => {
    try {
      // Store up to 20 recent photos with compressed thumbnails
      const toSave = capturedPhotos.slice(0, 20);
      localStorage.setItem('luminacam_photos', JSON.stringify(toSave));
    } catch (err) {
      console.warn('Could not persist photos to localStorage:', err);
    }
  }, [capturedPhotos]);

  // Start / restart camera stream
  const startCamera = useCallback(async () => {
    setCameraError(null);

    // Stop existing tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    try {
      const constraints = {
        audio: false,
        video: {
          facingMode: isFacingUser ? 'user' : 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      };

      let mediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch {
        // Fallback to basic constraint if high-res failed
        mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: isFacingUser ? 'user' : 'environment' }
        });
      }

      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      if (err.name === 'NotAllowedError') {
        setCameraError('Camera permission was denied. Please allow camera access in your browser settings.');
      } else if (err.name === 'NotFoundError') {
        setCameraError('No camera found on this device.');
      } else {
        setCameraError(`Unable to start camera: ${err.message || 'Unknown error'}`);
      }
    }
  }, [isFacingUser]);

  // Initialize camera on mount & camera flip
  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [startCamera]);

  // Camera flip
  const handleFlipCamera = () => {
    setIsFacingUser((prev) => !prev);
  };

  // Launch virtual studio camera
  const handleUseVirtualCamera = () => {
    setCameraError(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    const virtualStream = createMockCameraStream();
    streamRef.current = virtualStream;
    if (videoRef.current) {
      videoRef.current.srcObject = virtualStream;
    }
  };

  // Perform the actual snap
  const performSnap = useCallback(async () => {
    if (!videoRef.current || isCapturing) return;

    try {
      setIsCapturing(true);

      // Flash effect if enabled
      if (flashMode !== 'off') {
        setIsFlashing(true);
        setTimeout(() => setIsFlashing(false), 120);
      }

      // Shutter sound
      playShutterSound();

      // Capture composite high-res photo
      const newPhoto = await capturePhotoComposite({
        videoElement: videoRef.current,
        isMirrored: isFacingUser,
        activeColorFilter,
        activeCuteFilter,
        faceData,
        aspectRatio,
        addWatermark
      });

      // Update gallery & open preview modal
      setCapturedPhotos((prev) => [newPhoto, ...prev]);
      setCurrentModalPhoto(newPhoto);
    } catch (err) {
      console.error('Photo capture failed:', err);
    } finally {
      setIsCapturing(false);
      setCountdown(null);
    }
  }, [
    isCapturing,
    flashMode,
    isFacingUser,
    activeColorFilter,
    activeCuteFilter,
    faceData,
    aspectRatio,
    addWatermark
  ]);

  // Shutter button click with optional countdown timer
  const handleShutterClick = useCallback(() => {
    if (isCapturing || countdown !== null) return;

    if (timerSeconds === 0) {
      performSnap();
    } else {
      let count = timerSeconds;
      setCountdown(count);
      playTimerBeep(false);

      const interval = setInterval(() => {
        count -= 1;
        if (count > 0) {
          setCountdown(count);
          playTimerBeep(false);
        } else {
          clearInterval(interval);
          setCountdown(null);
          playTimerBeep(true);
          performSnap();
        }
      }, 1000);
    }
  }, [isCapturing, countdown, timerSeconds, performSnap]);

  // Keyboard shortcut: Spacebar to capture photo, ESC to close modal/gallery
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' && !currentModalPhoto && !isGalleryOpen) {
        e.preventDefault();
        handleShutterClick();
      } else if (e.code === 'Escape') {
        if (currentModalPhoto) setCurrentModalPhoto(null);
        if (isGalleryOpen) setIsGalleryOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentModalPhoto, isGalleryOpen, handleShutterClick]);

  // Delete photo handler
  const handleDeletePhoto = (photoId) => {
    setCapturedPhotos((prev) => prev.filter((p) => p.id !== photoId));
    if (currentModalPhoto?.id === photoId) {
      setCurrentModalPhoto(null);
    }
  };

  // Clear all photos handler
  const handleClearGallery = () => {
    if (window.confirm('Delete all saved photos from this session?')) {
      setCapturedPhotos([]);
      localStorage.removeItem('luminacam_photos');
    }
  };

  return (
    <main className="camera-app">
      {/* Top Pro Toolbar */}
      <ProToolbar
        flashMode={flashMode}
        setFlashMode={setFlashMode}
        timerSeconds={timerSeconds}
        setTimerSeconds={setTimerSeconds}
        aspectRatio={aspectRatio}
        setAspectRatio={setAspectRatio}
        showGrid={showGrid}
        setShowGrid={setShowGrid}
        addWatermark={addWatermark}
        setAddWatermark={setAddWatermark}
        onFlipCamera={handleFlipCamera}
        isFacingUser={isFacingUser}
      />

      {/* Main Viewfinder Stage */}
      <CameraViewfinder
        videoRef={videoRef}
        isFacingUser={isFacingUser}
        aspectRatio={aspectRatio}
        showGrid={showGrid}
        activeColorFilter={activeColorFilter}
        activeCuteFilter={activeCuteFilter}
        countdown={countdown}
        isFlashing={isFlashing}
        onFaceUpdate={setFaceData}
        cameraError={cameraError}
        onRetryCamera={startCamera}
        onUseVirtualCamera={handleUseVirtualCamera}
      />

      {/* Bottom Controls Deck */}
      <CameraControls
        onShutterClick={handleShutterClick}
        isCapturing={isCapturing}
        lastPhoto={capturedPhotos[0] || null}
        photoCount={capturedPhotos.length}
        onOpenGallery={() => setIsGalleryOpen(true)}
        onFlipCamera={handleFlipCamera}
        isFacingUser={isFacingUser}
        activeCuteFilter={activeCuteFilter}
        setActiveCuteFilter={setActiveCuteFilter}
        activeColorFilter={activeColorFilter}
        setActiveColorFilter={setActiveColorFilter}
      />

      {/* Photo Preview & Download Modal */}
      {currentModalPhoto && (
        <PhotoModal
          photo={currentModalPhoto}
          onClose={() => setCurrentModalPhoto(null)}
          onDelete={handleDeletePhoto}
        />
      )}

      {/* Saved Snaps Gallery Drawer */}
      <GalleryDrawer
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        photos={capturedPhotos}
        onSelectPhoto={(p) => {
          setIsGalleryOpen(false);
          setCurrentModalPhoto(p);
        }}
        onDeletePhoto={handleDeletePhoto}
        onClearGallery={handleClearGallery}
      />
    </main>
  );
}
