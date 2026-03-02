import type { ContextProfile, SituationPreset, ThresholdModifiers } from '../types/context'

export interface AnalysisParameters {
  thresholds: ComputedThresholds
  weights: ChannelWeights
  interpretationHints: string[]
  activeWarnings: string[]
  suppressionFactors: string[]
  amplificationFactors: string[]
  reliability: ReliabilityReport
}

export interface ComputedThresholds {
  microexpressionMin: number      // 0.0 - 1.0 AU intensity threshold
  incongruenceAlert: number       // 0 - 100 score threshold
  gazeAlertDuration: number       // ms
  pauseAlertDuration: number      // ms
  baselineDeviationZ: number      // z-score threshold for baseline deviation
}

export interface ChannelWeights {
  face: number
  voice: number
  body: number
  vitals: number
  gaze: number
}

export interface ReliabilityReport {
  overall: number             // 0 - 100
  faceChannel: number         // 0 - 100
  voiceChannel: number        // 0 - 100
  bodyChannel: number         // 0 - 100
  warnings: string[]
}

const DEFAULT_THRESHOLDS: ComputedThresholds = {
  microexpressionMin: 0.15,
  incongruenceAlert: 65,
  gazeAlertDuration: 2000,
  pauseAlertDuration: 800,
  baselineDeviationZ: 2.0,
}

const DEFAULT_WEIGHTS: ChannelWeights = {
  face: 0.35,
  voice: 0.30,
  body: 0.20,
  vitals: 0.05,
  gaze: 0.10,
}

function mergeModifiers(presets: SituationPreset[]): ThresholdModifiers {
  if (presets.length === 0) {
    return {
      microexpressionSensitivity: 1.0,
      incongruenceWeight: 1.0,
      gazeWeight: 1.0,
      pauseWeight: 1.0,
      baselineStrictness: 1.0,
      falsePositiveBuffer: 0.1,
    }
  }

  // Average the modifiers, but take max falsePositiveBuffer
  const avg = (key: keyof ThresholdModifiers) =>
    presets.reduce((sum, p) => sum + p.thresholdModifiers[key], 0) / presets.length

  return {
    microexpressionSensitivity: avg('microexpressionSensitivity'),
    incongruenceWeight: avg('incongruenceWeight'),
    gazeWeight: avg('gazeWeight'),
    pauseWeight: avg('pauseWeight'),
    baselineStrictness: avg('baselineStrictness'),
    falsePositiveBuffer: Math.max(...presets.map(p => p.thresholdModifiers.falsePositiveBuffer)),
  }
}

export class ContextEngine {
  compute(profile: ContextProfile): AnalysisParameters {
    const allPresets: SituationPreset[] = [
      ...profile.situation,
      ...profile.cultural,
      ...profile.medical,
      ...profile.substance,
      ...(profile.subject.presets || []),
    ]

    const modifiers = mergeModifiers(allPresets)

    // Compute thresholds
    const thresholds: ComputedThresholds = {
      microexpressionMin: DEFAULT_THRESHOLDS.microexpressionMin / modifiers.microexpressionSensitivity,
      incongruenceAlert: DEFAULT_THRESHOLDS.incongruenceAlert / modifiers.incongruenceWeight,
      gazeAlertDuration: DEFAULT_THRESHOLDS.gazeAlertDuration / modifiers.gazeWeight,
      pauseAlertDuration: DEFAULT_THRESHOLDS.pauseAlertDuration / modifiers.pauseWeight,
      baselineDeviationZ: DEFAULT_THRESHOLDS.baselineDeviationZ / modifiers.baselineStrictness,
    }

    // Compute channel weights with gaze modifier
    const weights: ChannelWeights = {
      ...DEFAULT_WEIGHTS,
      gaze: Math.min(0.2, DEFAULT_WEIGHTS.gaze * modifiers.gazeWeight),
    }
    // Renormalize
    const total = Object.values(weights).reduce((s, v) => s + v, 0)
    ;(Object.keys(weights) as (keyof ChannelWeights)[]).forEach(k => {
      weights[k] = weights[k] / total
    })

    // Collect interpretation hints and warnings
    const interpretationHints = allPresets.flatMap(p => p.interpretationHints)
    const activeWarnings = allPresets.flatMap(p => p.warningFlags)
    const suppressionFactors = allPresets.flatMap(p => p.suppressionFactors)
    const amplificationFactors = allPresets.flatMap(p => p.amplificationFactors)

    // Reliability report
    const faceReliability = this.computeChannelReliability(allPresets, 'face')
    const reliability: ReliabilityReport = {
      overall: Math.round(faceReliability * 0.4 + 70 * 0.6 * (1 - modifiers.falsePositiveBuffer)),
      faceChannel: faceReliability,
      voiceChannel: Math.round(90 * (1 - modifiers.falsePositiveBuffer * 0.5)),
      bodyChannel: Math.round(80 * (1 - modifiers.falsePositiveBuffer * 0.3)),
      warnings: activeWarnings.filter(w => w.startsWith('WARNUNG') || w.startsWith('KRITISCH') || w.startsWith('ACHTUNG')),
    }

    return {
      thresholds,
      weights,
      interpretationHints,
      activeWarnings,
      suppressionFactors,
      amplificationFactors,
      reliability,
    }
  }

  private computeChannelReliability(presets: SituationPreset[], _channel: string): number {
    // Check for critical face suppressors
    const criticalMedical = presets.some(p =>
      ['med_parkinsons', 'med_bells_palsy', 'med_stroke'].includes(p.id)
    )
    if (criticalMedical) return 20

    const autismPreset = presets.some(p => p.id === 'psych_autism')
    if (autismPreset) return 30

    const highBuffer = presets.some(p => p.thresholdModifiers.falsePositiveBuffer > 0.4)
    if (highBuffer) return 50

    return 85
  }
}
