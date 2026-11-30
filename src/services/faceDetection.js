// Multi-Face Tracking Service with MediaPipe FaceLandmarker and Resilient Fallback

let faceLandmarker = null;
let initPromise = null;
const smoothedFaces = [];
const SMOOTH_FACTOR = 0.45;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export async function initFaceLandmarker() {
  if (faceLandmarker) return faceLandmarker;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const { FilesetResolver, FaceLandmarker } = await import('@mediapipe/tasks-vision');
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );

      faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'GPU'
        },
        outputFaceBlendshapes: false,
        runningMode: 'VIDEO',
        numFaces: 3
      });

      return faceLandmarker;
    } catch (err) {
      console.warn('MediaPipe FaceLandmarker unavailable, using fallback tracker:', err);
      return null;
    }
  })();

  return initPromise;
}

function extractFaceFromLandmarks(lm, isMirrored) {
  let leftEye = { x: lm[33].x, y: lm[33].y };
  let rightEye = { x: lm[263].x, y: lm[263].y };
  const forehead = { x: lm[10].x, y: lm[10].y };
  const noseTip = { x: lm[1].x, y: lm[1].y };
  const chin = { x: lm[152].x, y: lm[152].y };
  let leftCheek = { x: lm[234].x, y: lm[234].y };
  let rightCheek = { x: lm[454].x, y: lm[454].y };
  const mouthCenter = {
    x: (lm[13].x + lm[14].x) / 2,
    y: (lm[13].y + lm[14].y) / 2
  };

  if (isMirrored) {
    leftEye.x = 1 - leftEye.x;
    rightEye.x = 1 - rightEye.x;
    forehead.x = 1 - forehead.x;
    noseTip.x = 1 - noseTip.x;
    chin.x = 1 - chin.x;
    leftCheek.x = 1 - leftCheek.x;
    rightCheek.x = 1 - rightCheek.x;
    mouthCenter.x = 1 - mouthCenter.x;

    [leftEye, rightEye] = [rightEye, leftEye];
    [leftCheek, rightCheek] = [rightCheek, leftCheek];
  }

  const eyeDistance = Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y);
  const eyesCenter = {
    x: (leftEye.x + rightEye.x) / 2,
    y: (leftEye.y + rightEye.y) / 2
  };
  const angle = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);

  return {
    isDetected: true,
    isAIActive: true,
    forehead,
    noseTip,
    chin,
    leftEye,
    rightEye,
    eyesCenter,
    leftCheek,
    rightCheek,
    mouthCenter,
    eyeDistance,
    faceWidth: eyeDistance * 2.35,
    faceHeight: Math.hypot(chin.x - forehead.x, chin.y - forehead.y),
    angle
  };
}

function smoothFace(prev, next) {
  if (!prev || !prev.isAIActive) return next;
  const keys = ['forehead', 'noseTip', 'chin', 'leftEye', 'rightEye', 'eyesCenter', 'leftCheek', 'rightCheek', 'mouthCenter'];
  const result = { ...next };
  for (const k of keys) {
    result[k] = {
      x: lerp(prev[k].x, next[k].x, SMOOTH_FACTOR),
      y: lerp(prev[k].y, next[k].y, SMOOTH_FACTOR)
    };
  }
  result.eyeDistance = lerp(prev.eyeDistance, next.eyeDistance, SMOOTH_FACTOR);
  result.faceWidth = lerp(prev.faceWidth, next.faceWidth, SMOOTH_FACTOR);
  result.faceHeight = lerp(prev.faceHeight, next.faceHeight, SMOOTH_FACTOR);
  result.angle = lerp(prev.angle, next.angle, SMOOTH_FACTOR);
  return result;
}

export function detectFacesInVideo(videoElement, isMirrored = false) {
  if (!videoElement || videoElement.readyState < 2 || !faceLandmarker) {
    return [getDefaultFace()];
  }

  try {
    const results = faceLandmarker.detectForVideo(videoElement, performance.now());
    if (results?.faceLandmarks?.length > 0) {
      return results.faceLandmarks.map((lm, idx) => {
        const raw = extractFaceFromLandmarks(lm, isMirrored);
        smoothedFaces[idx] = smoothFace(smoothedFaces[idx], raw);
        return smoothedFaces[idx];
      });
    }
  } catch {
    // fallback below
  }

  return [getDefaultFace()];
}

export function detectFaceInVideo(videoElement, isMirrored = false) {
  return detectFacesInVideo(videoElement, isMirrored)[0];
}

export function getDefaultFace() {
  return {
    isDetected: false,
    isAIActive: false,
    forehead: { x: 0.5, y: 0.28 },
    noseTip: { x: 0.5, y: 0.48 },
    chin: { x: 0.5, y: 0.68 },
    leftEye: { x: 0.42, y: 0.40 },
    rightEye: { x: 0.58, y: 0.40 },
    eyesCenter: { x: 0.5, y: 0.40 },
    leftCheek: { x: 0.35, y: 0.50 },
    rightCheek: { x: 0.65, y: 0.50 },
    mouthCenter: { x: 0.5, y: 0.58 },
    eyeDistance: 0.16,
    faceWidth: 0.38,
    faceHeight: 0.40,
    angle: 0
  };
}
