// Face Tracking Service with MediaPipe FaceLandmarker and Resilient Fallback

let faceLandmarker = null;
let isInitializing = false;
let initPromise = null;

// Smoothed tracking state
let smoothedFace = null;
const SMOOTH_FACTOR = 0.42;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Initialize MediaPipe FaceLandmarker
 */
export async function initFaceLandmarker() {
  if (faceLandmarker) return faceLandmarker;
  if (initPromise) return initPromise;

  isInitializing = true;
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
        numFaces: 1
      });

      isInitializing = false;
      return faceLandmarker;
    } catch (err) {
      console.warn('MediaPipe FaceLandmarker failed to initialize, using smooth fallback tracker:', err);
      isInitializing = false;
      return null;
    }
  })();

  return initPromise;
}

/**
 * Detect face landmarks in the video frame
 * Returns normalized coordinate anchors (0.0 to 1.0)
 */
export function detectFaceInVideo(videoElement, isMirrored = false) {
  if (!videoElement || videoElement.readyState < 2) {
    return smoothedFace || getDefaultFace();
  }

  let rawFace = null;

  if (faceLandmarker) {
    try {
      const now = performance.now();
      const results = faceLandmarker.detectForVideo(videoElement, now);

      if (results && results.faceLandmarks && results.faceLandmarks.length > 0) {
        const lm = results.faceLandmarks[0];

        // Key landmarks:
        // 10: Forehead / hairline top
        // 1: Nose tip
        // 152: Chin bottom
        // 33: Left eye outer corner
        // 263: Right eye outer corner
        // 13: Upper lip center
        // 14: Lower lip center
        // 234: Left cheek / ear line
        // 454: Right cheek / ear line

        let leftEye = { x: lm[33].x, y: lm[33].y };
        let rightEye = { x: lm[263].x, y: lm[263].y };
        let forehead = { x: lm[10].x, y: lm[10].y };
        let noseTip = { x: lm[1].x, y: lm[1].y };
        let chin = { x: lm[152].x, y: lm[152].y };
        let leftCheek = { x: lm[234].x, y: lm[234].y };
        let rightCheek = { x: lm[454].x, y: lm[454].y };
        let mouthCenter = {
          x: (lm[13].x + lm[14].x) / 2,
          y: (lm[13].y + lm[14].y) / 2
        };

        // If mirrored (selfie mode), flip X coordinates to match screen space
        if (isMirrored) {
          leftEye.x = 1 - leftEye.x;
          rightEye.x = 1 - rightEye.x;
          forehead.x = 1 - forehead.x;
          noseTip.x = 1 - noseTip.x;
          chin.x = 1 - chin.x;
          leftCheek.x = 1 - leftCheek.x;
          rightCheek.x = 1 - rightCheek.x;
          mouthCenter.x = 1 - mouthCenter.x;

          // Swap left and right eyes/cheeks for consistent visual positioning
          const tempEye = leftEye;
          leftEye = rightEye;
          rightEye = tempEye;

          const tempCheek = leftCheek;
          leftCheek = rightCheek;
          rightCheek = tempCheek;
        }

        const eyeDistance = Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y);
        const eyesCenter = {
          x: (leftEye.x + rightEye.x) / 2,
          y: (leftEye.y + rightEye.y) / 2
        };
        const angle = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);

        rawFace = {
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
          faceWidth: eyeDistance * 2.3,
          faceHeight: Math.hypot(chin.x - forehead.x, chin.y - forehead.y),
          angle
        };
      }
    } catch (err) {
      console.warn('Face detection step error:', err);
    }
  }

  // If no face was detected via AI or AI is not ready, use default fallback
  if (!rawFace) {
    const defaultF = getDefaultFace();
    if (!smoothedFace) {
      smoothedFace = defaultF;
    } else {
      // Smoothly drift back to center
      smoothedFace = {
        ...defaultF,
        isDetected: false,
        isAIActive: false
      };
    }
    return smoothedFace;
  }

  // Smooth the raw coordinates to avoid micro-jitters
  if (!smoothedFace || !smoothedFace.isAIActive) {
    smoothedFace = rawFace;
  } else {
    smoothedFace = {
      isDetected: true,
      isAIActive: true,
      forehead: {
        x: lerp(smoothedFace.forehead.x, rawFace.forehead.x, SMOOTH_FACTOR),
        y: lerp(smoothedFace.forehead.y, rawFace.forehead.y, SMOOTH_FACTOR)
      },
      noseTip: {
        x: lerp(smoothedFace.noseTip.x, rawFace.noseTip.x, SMOOTH_FACTOR),
        y: lerp(smoothedFace.noseTip.y, rawFace.noseTip.y, SMOOTH_FACTOR)
      },
      chin: {
        x: lerp(smoothedFace.chin.x, rawFace.chin.x, SMOOTH_FACTOR),
        y: lerp(smoothedFace.chin.y, rawFace.chin.y, SMOOTH_FACTOR)
      },
      leftEye: {
        x: lerp(smoothedFace.leftEye.x, rawFace.leftEye.x, SMOOTH_FACTOR),
        y: lerp(smoothedFace.leftEye.y, rawFace.leftEye.y, SMOOTH_FACTOR)
      },
      rightEye: {
        x: lerp(smoothedFace.rightEye.x, rawFace.rightEye.x, SMOOTH_FACTOR),
        y: lerp(smoothedFace.rightEye.y, rawFace.rightEye.y, SMOOTH_FACTOR)
      },
      eyesCenter: {
        x: lerp(smoothedFace.eyesCenter.x, rawFace.eyesCenter.x, SMOOTH_FACTOR),
        y: lerp(smoothedFace.eyesCenter.y, rawFace.eyesCenter.y, SMOOTH_FACTOR)
      },
      leftCheek: {
        x: lerp(smoothedFace.leftCheek.x, rawFace.leftCheek.x, SMOOTH_FACTOR),
        y: lerp(smoothedFace.leftCheek.y, rawFace.leftCheek.y, SMOOTH_FACTOR)
      },
      rightCheek: {
        x: lerp(smoothedFace.rightCheek.x, rawFace.rightCheek.x, SMOOTH_FACTOR),
        y: lerp(smoothedFace.rightCheek.y, rawFace.rightCheek.y, SMOOTH_FACTOR)
      },
      mouthCenter: {
        x: lerp(smoothedFace.mouthCenter.x, rawFace.mouthCenter.x, SMOOTH_FACTOR),
        y: lerp(smoothedFace.mouthCenter.y, rawFace.mouthCenter.y, SMOOTH_FACTOR)
      },
      eyeDistance: lerp(smoothedFace.eyeDistance, rawFace.eyeDistance, SMOOTH_FACTOR),
      faceWidth: lerp(smoothedFace.faceWidth, rawFace.faceWidth, SMOOTH_FACTOR),
      faceHeight: lerp(smoothedFace.faceHeight, rawFace.faceHeight, SMOOTH_FACTOR),
      angle: lerp(smoothedFace.angle, rawFace.angle, SMOOTH_FACTOR)
    };
  }

  return smoothedFace;
}

/**
 * Default fallback anchor coordinates (center of viewfinder)
 */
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
