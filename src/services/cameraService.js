// Hardware-aware Camera Service using MediaDevices & MediaTrackCapabilities

export const RESOLUTION_MAP = {
  '720p': { width: { ideal: 1280 }, height: { ideal: 720 }, label: 'HD 720p' },
  '1080p': { width: { ideal: 1920 }, height: { ideal: 1080 }, label: 'FHD 1080p' },
  '4k': { width: { ideal: 3840 }, height: { ideal: 2160 }, label: 'UHD 4K' }
};

export async function enumerateCameras() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return [];
    }
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((d) => d.kind === 'videoinput');
  } catch {
    return [];
  }
}

export async function requestCameraStream({
  deviceId = null,
  facingMode = 'user',
  resolution = '1080p'
} = {}) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Camera API (getUserMedia) is not supported in this browser or requires HTTPS.');
  }

  const res = RESOLUTION_MAP[resolution] || RESOLUTION_MAP['1080p'];

  const videoConstraints = deviceId
    ? { deviceId: { exact: deviceId }, ...res }
    : { facingMode, ...res };

  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: videoConstraints
    });
  } catch (err) {
    // Graceful fallback if ideal resolution or exact deviceId fails
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: deviceId ? { deviceId } : { facingMode }
      });
    } catch {
      throw err;
    }
  }
}

export function extractCapabilities(stream) {
  if (!stream) return {};
  const track = stream.getVideoTracks()[0];
  if (!track || typeof track.getCapabilities !== 'function') {
    return {};
  }
  try {
    const caps = track.getCapabilities();
    return {
      zoom: caps.zoom || null,
      exposureCompensation: caps.exposureCompensation || null,
      iso: caps.iso || null,
      colorTemperature: caps.colorTemperature || null,
      focusDistance: caps.focusDistance || null,
      torch: Boolean(caps.torch),
      width: caps.width || null,
      height: caps.height || null,
      frameRate: caps.frameRate || null
    };
  } catch {
    return {};
  }
}

export async function applyTrackConstraint(stream, key, value) {
  if (!stream) return false;
  const track = stream.getVideoTracks()[0];
  if (!track || typeof track.applyConstraints !== 'function') return false;
  try {
    await track.applyConstraints({ advanced: [{ [key]: value }] });
    return true;
  } catch (err) {
    console.warn(`Constraint ${key}=${value} not supported by hardware:`, err);
    return false;
  }
}

export function stopStream(stream) {
  if (!stream) return;
  try {
    stream.getTracks().forEach((track) => track.stop());
  } catch {
    // ignore cleanup errors
  }
}
