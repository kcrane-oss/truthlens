import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import type { FacialActionUnit, GazeData } from '../../types/analysis'
import { AUDetector } from './AUDetector'

export interface FaceFrameResult {
  actionUnits: FacialActionUnit[]
  gaze: GazeData | null
  landmarks: number[][] | null
  timestamp: number
}

export class FaceMeshPipeline {
  private faceLandmarker: FaceLandmarker | null = null
  private auDetector: AUDetector
  private isInitialized = false
  private lastBlinkTime = 0
  private blinkCount = 0
  private sessionStart = Date.now()

  constructor() {
    this.auDetector = new AUDetector()
  }

  async initialize(): Promise<void> {
    const filesetResolver = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm'
    )

    this.faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
        delegate: 'GPU',
      },
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: false,
      runningMode: 'VIDEO',
      numFaces: 1,
    })

    this.isInitialized = true
    this.sessionStart = Date.now()
  }

  async processFrame(
    video: HTMLVideoElement | ImageBitmap,
    timestampMs: number
  ): Promise<FaceFrameResult | null> {
    if (!this.faceLandmarker || !this.isInitialized) return null

    const result = this.faceLandmarker.detectForVideo(video as HTMLVideoElement, timestampMs)

    if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
      return null
    }

    const landmarks = result.faceLandmarks[0].map(lm => [lm.x, lm.y, lm.z ?? 0])
    const blendshapes = result.faceBlendshapes?.[0]?.categories ?? []

    const now = timestampMs
    const sessionTime = now - this.sessionStart

    const actionUnits = this.auDetector.detectFromLandmarks(landmarks, blendshapes, now)
    const gaze = this.extractGaze(landmarks, now)

    return {
      actionUnits,
      gaze,
      landmarks,
      timestamp: now,
    }
  }

  private extractGaze(landmarks: number[][], timestamp: number): GazeData {
    // Iris landmarks: 468-472 (left iris), 473-477 (right iris)
    // Eye corners for reference
    const leftIris = landmarks[468] ?? [0, 0, 0]
    const rightIris = landmarks[473] ?? [0, 0, 0]
    const leftEyeLeft = landmarks[33] ?? [0, 0, 0]
    const leftEyeRight = landmarks[133] ?? [0, 0, 0]
    const rightEyeLeft = landmarks[362] ?? [0, 0, 0]
    const rightEyeRight = landmarks[263] ?? [0, 0, 0]

    // Normalize iris position within eye
    const leftGazeX = this.normalize(leftIris[0], leftEyeLeft[0], leftEyeRight[0])
    const rightGazeX = this.normalize(rightIris[0], rightEyeLeft[0], rightEyeRight[0])
    const gazeX = (leftGazeX + rightGazeX) / 2 - 0.5

    // Upper/lower lids for Y
    const leftUpper = landmarks[159] ?? [0, 0, 0]
    const leftLower = landmarks[145] ?? [0, 0, 0]
    const leftGazeY = this.normalize(leftIris[1], leftUpper[1], leftLower[1]) - 0.5

    // Blink detection via eye aspect ratio
    const leftEAR = this.eyeAspectRatio(landmarks, 'left')
    const isBlinking = leftEAR < 0.15

    if (isBlinking && timestamp - this.lastBlinkTime > 200) {
      this.blinkCount++
      this.lastBlinkTime = timestamp
    }

    const minutesElapsed = (timestamp - this.sessionStart) / 60000
    const blinkRate = minutesElapsed > 0 ? this.blinkCount / minutesElapsed : 15

    return {
      x: gazeX * 2,
      y: leftGazeY * 2,
      blinkRate,
      pupilDilation: 0.5, // requires specialized hardware for accurate measurement
      fixationDuration: 0,
      saccadeVelocity: 0,
      timestamp,
    }
  }

  private normalize(value: number, min: number, max: number): number {
    if (max === min) return 0.5
    return (value - min) / (max - min)
  }

  private eyeAspectRatio(landmarks: number[][], eye: 'left' | 'right'): number {
    const idx = eye === 'left'
      ? { upper: 159, lower: 145, left: 33, right: 133 }
      : { upper: 386, lower: 374, left: 362, right: 263 }

    const upper = landmarks[idx.upper] ?? [0, 0, 0]
    const lower = landmarks[idx.lower] ?? [0, 0, 0]
    const left = landmarks[idx.left] ?? [0, 0, 0]
    const right = landmarks[idx.right] ?? [0, 0, 0]

    const vertDist = Math.sqrt(Math.pow(upper[1] - lower[1], 2))
    const horizDist = Math.sqrt(Math.pow(left[0] - right[0], 2))

    return horizDist > 0 ? vertDist / horizDist : 0.3
  }

  destroy(): void {
    this.faceLandmarker?.close()
    this.faceLandmarker = null
    this.isInitialized = false
  }
}
