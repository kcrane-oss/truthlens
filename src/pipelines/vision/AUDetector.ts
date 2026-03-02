import type { FacialActionUnit } from '../../types/analysis'

/**
 * Action Unit Detector
 * 
 * Maps MediaPipe FaceLandmarker outputs to FACS Action Units.
 * Combines blendshape scores (when available) with geometric landmark distances.
 * 
 * Reference:
 * - FACS Manual (Ekman, Friesen, Hager, 2002)
 * - MediaPipe Face Landmarker documentation
 */

interface BlendshapeCategory {
  displayName: string
  index: number
  score: number
  categoryName: string
}

// MediaPipe blendshape → AU mapping
const BLENDSHAPE_AU_MAP: Record<string, { au: string; name: string; weight: number }> = {
  'browInnerUp': { au: 'AU1', name: 'Inner Brow Raise', weight: 1.0 },
  'browOuterUpLeft': { au: 'AU2', name: 'Outer Brow Raise', weight: 0.9 },
  'browOuterUpRight': { au: 'AU2', name: 'Outer Brow Raise', weight: 0.9 },
  'browDownLeft': { au: 'AU4', name: 'Brow Lowerer', weight: 0.95 },
  'browDownRight': { au: 'AU4', name: 'Brow Lowerer', weight: 0.95 },
  'eyeWideLeft': { au: 'AU5', name: 'Upper Lid Raiser', weight: 0.8 },
  'eyeWideRight': { au: 'AU5', name: 'Upper Lid Raiser', weight: 0.8 },
  'cheekSquintLeft': { au: 'AU6', name: 'Cheek Raiser', weight: 0.9 },
  'cheekSquintRight': { au: 'AU6', name: 'Cheek Raiser', weight: 0.9 },
  'eyeSquintLeft': { au: 'AU7', name: 'Lid Tightener', weight: 0.85 },
  'eyeSquintRight': { au: 'AU7', name: 'Lid Tightener', weight: 0.85 },
  'noseSneerLeft': { au: 'AU9', name: 'Nose Wrinkler', weight: 0.9 },
  'noseSneerRight': { au: 'AU9', name: 'Nose Wrinkler', weight: 0.9 },
  'mouthSmileLeft': { au: 'AU12', name: 'Lip Corner Puller', weight: 0.95 },
  'mouthSmileRight': { au: 'AU12', name: 'Lip Corner Puller', weight: 0.95 },
  'mouthDimpleLeft': { au: 'AU14', name: 'Dimpler / Contempt', weight: 0.85 },
  'mouthDimpleRight': { au: 'AU14', name: 'Dimpler / Contempt', weight: 0.85 },
  'mouthFrownLeft': { au: 'AU15', name: 'Lip Corner Depressor', weight: 0.9 },
  'mouthFrownRight': { au: 'AU15', name: 'Lip Corner Depressor', weight: 0.9 },
  'mouthPucker': { au: 'AU18', name: 'Lip Puckerer', weight: 0.8 },
  'mouthPress': { au: 'AU24', name: 'Lip Pressor', weight: 0.85 },
  'mouthOpen': { au: 'AU25', name: 'Lips Part', weight: 0.9 },
  'jawOpen': { au: 'AU26', name: 'Jaw Drop', weight: 0.95 },
  'mouthStretchLeft': { au: 'AU20', name: 'Lip Stretcher', weight: 0.8 },
  'mouthStretchRight': { au: 'AU20', name: 'Lip Stretcher', weight: 0.8 },
  'mouthRollLower': { au: 'AU17', name: 'Chin Raiser', weight: 0.75 },
}

export class AUDetector {
  private auHistory: Map<string, number[]> = new Map()
  private readonly HISTORY_LENGTH = 5

  detectFromLandmarks(
    landmarks: number[][],
    blendshapes: BlendshapeCategory[],
    timestamp: number
  ): FacialActionUnit[] {
    const auMap = new Map<string, { intensity: number; count: number; name: string }>()

    // Process blendshapes
    for (const shape of blendshapes) {
      const mapping = BLENDSHAPE_AU_MAP[shape.categoryName]
      if (!mapping || shape.score < 0.01) continue

      const existing = auMap.get(mapping.au)
      if (existing) {
        existing.intensity = Math.max(existing.intensity, shape.score * mapping.weight)
        existing.count++
      } else {
        auMap.set(mapping.au, {
          intensity: shape.score * mapping.weight,
          count: 1,
          name: mapping.name,
        })
      }
    }

    // Geometric AU derivations (fallback/enhancement)
    const geometricAUs = this.computeGeometricAUs(landmarks)
    for (const [au, data] of geometricAUs) {
      if (!auMap.has(au)) {
        auMap.set(au, data)
      } else {
        // Blend geometric and blendshape
        const existing = auMap.get(au)!
        existing.intensity = (existing.intensity * 0.7 + data.intensity * 0.3)
      }
    }

    // Convert to output format with smoothing
    const results: FacialActionUnit[] = []
    for (const [au, data] of auMap) {
      const smoothed = this.smooth(au, data.intensity)
      if (smoothed > 0.05) {
        results.push({
          au,
          name: data.name,
          intensity: Math.min(1.0, smoothed),
          confidence: Math.min(1.0, 0.6 + data.intensity * 0.4),
          timestamp,
        })
      }
    }

    return results.sort((a, b) => b.intensity - a.intensity)
  }

  private computeGeometricAUs(landmarks: number[][]): Map<string, { intensity: number; count: number; name: string }> {
    const aus = new Map<string, { intensity: number; count: number; name: string }>()

    // AU1: Inner Brow Raise — distance from inner brows to bridge of nose
    const innerBrowLeft = landmarks[55]
    const innerBrowRight = landmarks[285]
    const noseBridge = landmarks[6]
    if (innerBrowLeft && innerBrowRight && noseBridge) {
      const leftDist = Math.abs(innerBrowLeft[1] - noseBridge[1])
      const rightDist = Math.abs(innerBrowRight[1] - noseBridge[1])
      const au1 = this.normalizeDistance((leftDist + rightDist) / 2, 0.03, 0.08)
      if (au1 > 0.1) aus.set('AU1', { intensity: au1, count: 1, name: 'Inner Brow Raise' })
    }

    // AU4: Brow Lowerer — brow convergence
    if (innerBrowLeft && innerBrowRight) {
      const browDist = Math.abs(innerBrowLeft[0] - innerBrowRight[0])
      const au4 = 1.0 - this.normalizeDistance(browDist, 0.03, 0.09)
      if (au4 > 0.2) aus.set('AU4', { intensity: au4, count: 1, name: 'Brow Lowerer' })
    }

    // AU6: Cheek Raiser — cheek height relative to eye
    const leftCheek = landmarks[116]
    const leftEyeCenter = landmarks[159]
    if (leftCheek && leftEyeCenter) {
      const cheekRaise = Math.max(0, leftEyeCenter[1] - leftCheek[1])
      const au6 = this.normalizeDistance(cheekRaise, 0.01, 0.04)
      if (au6 > 0.1) aus.set('AU6', { intensity: au6, count: 1, name: 'Cheek Raiser' })
    }

    return aus
  }

  private normalizeDistance(value: number, min: number, max: number): number {
    return Math.max(0, Math.min(1, (value - min) / (max - min)))
  }

  private smooth(au: string, value: number): number {
    const history = this.auHistory.get(au) ?? []
    history.push(value)
    if (history.length > this.HISTORY_LENGTH) history.shift()
    this.auHistory.set(au, history)
    return history.reduce((s, v) => s + v, 0) / history.length
  }
}
