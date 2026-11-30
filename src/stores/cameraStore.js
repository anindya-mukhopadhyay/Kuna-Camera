import { create } from 'zustand';

export const CAMERA_MODES = [
  { id: 'photo', label: 'Photo', description: 'Balanced auto-exposure & crisp color' },
  { id: 'portrait', label: 'Portrait', description: 'Soft background blur & skin tone focus' },
  { id: 'night', label: 'Night', description: 'Multi-frame low-light boost & denoise' },
  { id: 'macro', label: 'Macro', description: 'Close-up detail & sharpness boost' },
  { id: 'panorama', label: 'Panorama', description: 'Wide-angle stitched capture guide' },
  { id: 'burst', label: 'Burst', description: 'Rapid 5-shot continuous sequence' },
  { id: 'selfie', label: 'Selfie', description: 'Front camera with mirror & soft glow' },
  { id: 'square', label: 'Square', description: 'Classic 1:1 social framing' },
  { id: 'beauty', label: 'Beauty', description: 'Natural skin smoothing & radiance' },
  { id: 'manual', label: 'Manual', description: 'Pro ISO, EV, focus & WB controls' }
];

export const useCameraStore = create((set) => ({
  mode: 'photo',
  devices: [],
  selectedDeviceId: null,
  facingMode: 'user',
  resolution: '1080p',
  aspectRatio: '4-3',
  gridType: '3x3',
  timerSeconds: 0,
  flashMode: 'off',
  torchOn: false,
  mirrorSelfie: true,
  shutterSound: true,
  activeColorFilterId: 'original',
  filterIntensity: 100,
  activeARFilterId: 'none',
  capabilities: {},
  manualValues: {
    zoom: 1,
    exposureCompensation: 0,
    iso: 100,
    colorTemperature: 5500,
    focusDistance: 0.5
  },

  setMode: (mode) =>
    set((state) => {
      const updates = { mode };
      if (mode === 'square') updates.aspectRatio = '1-1';
      if (mode === 'selfie') updates.facingMode = 'user';
      return { ...state, ...updates };
    }),
  setDevices: (devices) => set({ devices }),
  setSelectedDeviceId: (selectedDeviceId) => set({ selectedDeviceId }),
  setFacingMode: (facingMode) => set({ facingMode, selectedDeviceId: null }),
  setResolution: (resolution) => set({ resolution }),
  setAspectRatio: (aspectRatio) => set({ aspectRatio }),
  setGridType: (gridType) => set({ gridType }),
  setTimerSeconds: (timerSeconds) => set({ timerSeconds }),
  setFlashMode: (flashMode) => set({ flashMode }),
  setTorchOn: (torchOn) => set({ torchOn }),
  setMirrorSelfie: (mirrorSelfie) => set({ mirrorSelfie }),
  setShutterSound: (shutterSound) => set({ shutterSound }),
  setActiveColorFilterId: (activeColorFilterId) => set({ activeColorFilterId }),
  setFilterIntensity: (filterIntensity) => set({ filterIntensity }),
  setActiveARFilterId: (activeARFilterId) => set({ activeARFilterId }),
  setCapabilities: (capabilities) => set({ capabilities }),
  setManualValue: (key, val) =>
    set((state) => ({
      manualValues: { ...state.manualValues, [key]: val }
    }))
}));
